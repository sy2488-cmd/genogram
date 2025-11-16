# Frontend Implementation Guide

This guide provides detailed instructions for building the React frontend for the Genogram App.

## 📦 What's Already Done

✅ Project structure and configuration
✅ TypeScript configs
✅ Vite setup
✅ Type definitions (`src/types/genogram.types.ts`)
✅ Global CSS with design system
✅ Backend API (fully functional)

## 🎯 What Needs to Be Built

### Phase 1: Foundation (Start Here)

#### 1.1 API Client Setup

Create `src/lib/api.ts`:
```typescript
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

Create `src/lib/auth.ts`:
```typescript
import { api } from './api';
import { User } from '@/types/genogram.types';

export interface LoginData {
  email: string;
  password: string;
}

export interface SignupData extends LoginData {
  name?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authApi = {
  signup: (data: SignupData) =>
    api.post<AuthResponse>('/auth/signup', data),
  
  login: (data: LoginData) =>
    api.post<AuthResponse>('/auth/login', data),
  
  getMe: () =>
    api.get<User>('/auth/me'),
  
  requestReset: (email: string) =>
    api.post('/auth/request-reset', { email }),
  
  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword }),
};
```

Similar files for `src/lib/genograms.ts`, `src/lib/folders.ts`, `src/lib/feedback.ts`.

#### 1.2 State Management with Zustand

Create `src/store/authStore.ts`:
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types/genogram.types';
import { authApi, LoginData, SignupData } from '@/lib/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  
  login: (data: LoginData) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,
      
      login: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.login(data);
          const { user, token } = response.data;
          localStorage.setItem('auth_token', token);
          set({ user, token, isLoading: false });
        } catch (error: any) {
          set({
            error: error.response?.data?.error || 'Login failed',
            isLoading: false,
          });
          throw error;
        }
      },
      
      signup: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.signup(data);
          const { user, token } = response.data;
          localStorage.setItem('auth_token', token);
          set({ user, token, isLoading: false });
        } catch (error: any) {
          set({
            error: error.response?.data?.error || 'Signup failed',
            isLoading: false,
          });
          throw error;
        }
      },
      
      logout: () => {
        localStorage.removeItem('auth_token');
        set({ user: null, token: null });
      },
      
      fetchUser: async () => {
        const token = localStorage.getItem('auth_token');
        if (!token) return;
        
        set({ isLoading: true });
        try {
          const response = await authApi.getMe();
          set({ user: response.data, token, isLoading: false });
        } catch (error) {
          localStorage.removeItem('auth_token');
          set({ user: null, token: null, isLoading: false });
        }
      },
      
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token }),
    }
  )
);
```

#### 1.3 Router Setup

Create `src/App.tsx`:
```typescript
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';

// Pages (to be created)
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CreateGenogramPage from './pages/CreateGenogramPage';
import ViewGenogramPage from './pages/ViewGenogramPage';
import NotFoundPage from './pages/NotFoundPage';

// Protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuthStore();
  
  if (isLoading) {
    return <div>Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

function App() {
  const { fetchUser } = useAuthStore();
  
  useEffect(() => {
    fetchUser();
  }, [fetchUser]);
  
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create"
          element={
            <ProtectedRoute>
              <CreateGenogramPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/genogram/:id"
          element={
            <ProtectedRoute>
              <ViewGenogramPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

### Phase 2: UI Components

#### 2.1 Core Components

Build these reusable components in `src/components/`:

**Button.tsx**:
```typescript
import { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${styles.button} ${styles[variant]} ${styles[size]}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? 'Loading...' : children}
    </button>
  );
}
```

**Button.module.css**:
```css
.button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: var(--radius-md);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.primary {
  background-color: var(--color-primary);
  color: white;
}

.primary:hover:not(:disabled) {
  background-color: var(--color-primary-dark);
}

.secondary {
  background-color: var(--color-gray-200);
  color: var(--color-gray-800);
}

.danger {
  background-color: var(--color-error);
  color: white;
}

.sm {
  padding: 0.25rem 0.75rem;
  font-size: 0.875rem;
}

.md {
  padding: 0.5rem 1rem;
}

.lg {
  padding: 0.75rem 1.5rem;
  font-size: 1.125rem;
}
```

Similarly create: `Input.tsx`, `Card.tsx`, `Modal.tsx`, `Spinner.tsx`, etc.

#### 2.2 Layout Component

**Layout.tsx**:
```typescript
import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import styles from './Layout.module.css';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuthStore();
  
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link to="/" className={styles.logo}>
            Genogram App
          </Link>
          <nav className={styles.nav}>
            <Link to="/">Dashboard</Link>
            <Link to="/create">Create Genogram</Link>
            <span>{user?.email}</span>
            <button onClick={logout}>Logout</button>
          </nav>
        </div>
      </header>
      <main className={styles.main}>
        {children}
      </main>
      <footer className={styles.footer}>
        <p>&copy; 2025 Genogram App. Your family data is private and secure.</p>
      </footer>
    </div>
  );
}
```

### Phase 3: Pages

#### 3.1 Login Page

Create `src/pages/LoginPage.tsx`:
```typescript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const navigate = useNavigate();
  
  const { login, signup, error, isLoading } = useAuthStore();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (isSignup) {
        await signup({ email, password, name });
      } else {
        await login({ email, password });
      }
      navigate('/');
    } catch (err) {
      // Error is handled by store
    }
  };
  
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1>{isSignup ? 'Sign Up' : 'Log In'}</h1>
        
        {error && <div className={styles.error}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          {isSignup && (
            <Input
              label="Name (optional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          
          <Button type="submit" isLoading={isLoading}>
            {isSignup ? 'Sign Up' : 'Log In'}
          </Button>
        </form>
        
        <button
          className={styles.toggle}
          onClick={() => setIsSignup(!isSignup)}
        >
          {isSignup
            ? 'Already have an account? Log in'
            : "Don't have an account? Sign up"}
        </button>
      </div>
    </div>
  );
}
```

#### 3.2 Dashboard Page

Create `src/pages/DashboardPage.tsx` with:
- List of folders
- List of genograms (filtered by folder or all)
- Create folder button
- Create genogram button
- Search/filter functionality

#### 3.3 Create Genogram Page

This is the questionnaire wizard. Break it into steps:

1. **Setup**: Choose generations, basic options
2. **Self & Siblings**: Your info and siblings
3. **Parents**: Mother, father, their relationship
4. **Grandparents**: (if 4 generations)
5. **Partners & Children**: Your partners and kids
6. **Other People**: Step-parents, etc.
7. **Review**: Preview and submit

Use React Hook Form for form state and Zod for validation.

### Phase 4: Genogram Rendering ⭐

This is the most complex part. Create `src/components/GenogramRenderer.tsx`.

**Key Features:**
1. Parse `QuestionnaireData` into a graph
2. Layout algorithm:
   - Assign generation levels (y-axis)
   - Calculate positions (x-axis) with proper spacing
   - Handle couples (side-by-side)
   - Position children below parents
3. Render SVG symbols:
   - Male = square
   - Female = circle
   - Non-binary = diamond
   - Deceased = X through shape
4. Draw connections:
   - Horizontal line for couples
   - Vertical lines for parent-child
   - Special notations for divorce, etc.
5. Add labels (names, dates)
6. Generate legend

**Pseudo-code Structure:**

```typescript
interface LayoutNode {
  person: PersonData;
  x: number;
  y: number;
  generation: number;
}

interface LayoutEdge {
  type: 'couple' | 'parent-child';
  from: string;
  to: string;
  style: 'solid' | 'divorced' | 'separated';
}

function parseQuestionnaireData(data: QuestionnaireData): {
  nodes: LayoutNode[];
  edges: LayoutEdge[];
} {
  // Convert questionnaire data to graph
}

function calculateLayout(nodes: LayoutNode[]): LayoutNode[] {
  // Assign x, y coordinates
}

function renderSVG(nodes: LayoutNode[], edges: LayoutEdge[]): JSX.Element {
  return (
    <svg width="..." height="...">
      {edges.map(edge => <line ... />)}
      {nodes.map(node => (
        <>
          {/* Symbol based on gender */}
          <rect or <circle or <polygon />
          {/* X if deceased */}
          {/* Label */}
        </>
      ))}
    </svg>
  );
}
```

### Phase 5: Export Functionality

Create `src/lib/export.ts`:

```typescript
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export async function exportToPNG(element: HTMLElement, filename: string) {
  const canvas = await html2canvas(element);
  const url = canvas.toDataURL('image/png');
  
  const link = document.createElement('a');
  link.download = `${filename}.png`;
  link.href = url;
  link.click();
}

export async function exportToPDF(element: HTMLElement, filename: string) {
  const canvas = await html2canvas(element);
  const imgData = canvas.toDataURL('image/png');
  
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [canvas.width, canvas.height],
  });
  
  pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
  pdf.save(`${filename}.pdf`);
}

export function exportToSVG(svgElement: SVGElement, filename: string) {
  const svgData = new XMLSerializer().serializeToString(svgElement);
  const blob = new Blob([svgData], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.download = `${filename}.svg`;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}
```

### Phase 6: Feedback System

Create `src/components/FeedbackButton.tsx` - a floating button that opens a modal.

Create `src/components/FeedbackModal.tsx` with form to submit feedback.

## 🎨 Styling Approach

### Option 1: CSS Modules (Recommended)
- Keep styles scoped to components
- Use `.module.css` files
- Import with: `import styles from './Component.module.css'`

### Option 2: Styled Components
- Install `styled-components`
- Define styled components inline or in separate file

### Option 3: Tailwind CSS
- More setup but faster development
- Would need to configure with Vite

**Recommendation**: Use CSS Modules with the existing CSS variables from `index.css`.

## 🧪 Testing Tips

1. Start with hardcoded questionnaire data to test renderer
2. Test edge cases:
   - Only child
   - Multiple marriages
   - Complex blended families
   - Half-siblings
3. Test all relationship types
4. Verify export works in different browsers

## 📱 Responsive Design

- Desktop-first approach (genograms are complex)
- On mobile:
  - Make forms stack vertically
  - Allow horizontal scroll for genogram
  - Simplified navigation
  - Touch-friendly buttons

## ♿ Accessibility

- Semantic HTML
- ARIA labels where needed
- Keyboard navigation
- Focus indicators
- High contrast mode support
- Screen reader friendly

## 🚀 Performance

- Lazy load pages with React Router
- Memoize expensive calculations (genogram layout)
- Debounce auto-save
- Virtual scrolling for large lists (if needed)

## 📝 Development Checklist

- [ ] Set up API client
- [ ] Create auth store
- [ ] Build login/signup pages
- [ ] Create dashboard
- [ ] Build all UI components
- [ ] Implement questionnaire wizard
- [ ] **Build genogram renderer**
- [ ] Add export functionality
- [ ] Create feedback system
- [ ] Test with various family structures
- [ ] Mobile responsiveness
- [ ] Accessibility audit
- [ ] Error handling polish
- [ ] Loading states
- [ ] Empty states

## 🎯 Priority Order

1. **Auth flow** (login → dashboard)
2. **Basic genogram creation** (questionnaire → save)
3. **Genogram rendering** (display saved genogram)
4. **Export** (download genogram)
5. **Folder management**
6. **Edit genogram**
7. **Feedback system**
8. **Polish and refinement**

Good luck! The backend is solid, so focus on making the frontend intuitive and the genogram renderer robust.
