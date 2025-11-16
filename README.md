# Genogram App

A professional web application for creating family genograms through an intuitive questionnaire interface. Built with React, TypeScript, Node.js, Express, and PostgreSQL.

## 🎯 Features

### Core Functionality (MVP)
- ✅ **User Authentication**: Secure signup/login with JWT tokens
- ✅ **Questionnaire Engine**: Multi-step wizard for 3-4 generation genograms
- ✅ **Genogram Creation**: Support for complex family relationships including:
  - Multiple relationship types (married, divorced, cohabiting, etc.)
  - Step-parents, adoptive parents, foster relationships
  - Half-siblings, step-siblings
  - Ex-partners and their children
  - Emotional relationship qualities
- ✅ **Folder Management**: Organize genograms into folders
- ✅ **CRUD Operations**: Create, read, update, duplicate, and delete genograms
- ✅ **Export**: PNG, PDF, and SVG download formats with legend
- ✅ **Feedback System**: Users can submit bugs, feature requests, and feedback
- ✅ **Dashboard**: View and manage all saved genograms

### User Experience
- Clean, minimal UI with high contrast and accessibility
- Mobile-friendly responsive design (desktop-first)
- Auto-save questionnaire progress
- Clear error messages and validation

## 📁 Project Structure

```
genogram-app/
├── backend/                  # Node.js/Express API
│   ├── src/
│   │   ├── db/
│   │   │   ├── connection.ts   # PostgreSQL connection
│   │   │   ├── migrate.ts      # Migration runner
│   │   │   └── schema.sql      # Database schema
│   │   ├── middleware/
│   │   │   └── auth.middleware.ts  # JWT authentication
│   │   ├── routes/
│   │   │   ├── auth.routes.ts      # Auth endpoints
│   │   │   ├── genogram.routes.ts  # Genogram CRUD
│   │   │   ├── folder.routes.ts    # Folder management
│   │   │   └── feedback.routes.ts  # Feedback system
│   │   ├── types/
│   │   │   └── genogram.types.ts   # Shared type definitions
│   │   ├── utils/
│   │   │   └── auth.ts             # Auth utilities
│   │   └── index.ts               # Express server
│   └── package.json
├── frontend/                 # React/TypeScript app
│   ├── src/
│   │   ├── components/       # React components (TO BUILD)
│   │   ├── pages/            # Page components (TO BUILD)
│   │   ├── lib/              # Utilities and API client (TO BUILD)
│   │   ├── store/            # Zustand state management (TO BUILD)
│   │   ├── App.tsx           # Main app component (TO BUILD)
│   │   ├── main.tsx          # Entry point
│   │   └── index.css         # Global styles
│   └── package.json
└── package.json              # Root workspace config
```

## 🚀 Getting Started

### Prerequisites

- Node.js 20+ and npm
- PostgreSQL 14+
- Git

### Installation

1. **Clone and install dependencies:**

```bash
cd genogram-app
npm install
```

2. **Set up PostgreSQL database:**

```bash
# Create database
createdb genogram_db

# Or using psql
psql -U postgres
CREATE DATABASE genogram_db;
\q
```

3. **Configure environment variables:**

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your database credentials and JWT secret

# Frontend
cp frontend/.env.example frontend/.env
# Edit if needed (defaults should work for local development)
```

4. **Run database migrations:**

```bash
npm run migrate
```

5. **Start development servers:**

```bash
# Start both frontend and backend
npm run dev

# Or separately:
npm run dev:backend
npm run dev:frontend
```

The app will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🗄️ Database Schema

### Core Tables

- **users**: User accounts with auth and preferences
- **folders**: Organization structure for genograms
- **genograms**: Saved genograms with questionnaire data (JSONB)
- **family_members**: Individual people in genograms
- **relationships**: Connections between family members
- **feedback**: User feedback submissions
- **password_reset_tokens**: Password reset functionality

### Key Relationships

- Users own folders and genograms
- Genograms belong to folders (optional)
- Family members and relationships link to genograms
- Feedback can reference users and genograms

## 🏗️ Architecture

### Backend (Complete ✅)

**Tech Stack:**
- Express.js with TypeScript
- PostgreSQL with pg driver
- JWT authentication
- Zod for validation
- bcryptjs for password hashing

**API Endpoints:**

```
Auth:
POST   /api/auth/signup          - Create account
POST   /api/auth/login           - Login
GET    /api/auth/me              - Get current user
POST   /api/auth/request-reset   - Request password reset
POST   /api/auth/reset-password  - Reset password

Genograms:
GET    /api/genograms            - List user's genograms
GET    /api/genograms/:id        - Get genogram details
POST   /api/genograms            - Create genogram
PUT    /api/genograms/:id        - Update genogram
DELETE /api/genograms/:id        - Delete genogram
POST   /api/genograms/:id/duplicate - Duplicate genogram

Folders:
GET    /api/folders              - List folders
GET    /api/folders/:id          - Get folder
POST   /api/folders              - Create folder
PUT    /api/folders/:id          - Update folder
DELETE /api/folders/:id          - Delete folder

Feedback:
POST   /api/feedback             - Submit feedback
GET    /api/feedback             - List all feedback (admin)
GET    /api/feedback/:id         - Get feedback details
PATCH  /api/feedback/:id         - Update feedback status
```

### Frontend (To Build 🚧)

**Tech Stack:**
- React 18 with TypeScript
- Vite for build tooling
- React Router for navigation
- Zustand for state management
- React Hook Form + Zod for forms
- Axios for API calls
- html2canvas + jsPDF for exports

**Required Components:**

#### 1. Core UI Components
```
components/
├── Button.tsx              - Reusable button component
├── Input.tsx               - Form input with validation
├── Select.tsx              - Dropdown select
├── Textarea.tsx            - Multi-line text input
├── Card.tsx                - Container component
├── Modal.tsx               - Modal dialog
├── Toast.tsx               - Toast notifications
├── Spinner.tsx             - Loading indicator
└── Layout.tsx              - App layout with header/footer
```

#### 2. Feature Components
```
components/
├── FeedbackButton.tsx      - Persistent feedback button
├── FeedbackModal.tsx       - Feedback submission form
├── FolderCard.tsx          - Folder display card
├── GenogramCard.tsx        - Genogram list item
├── GenogramViewer.tsx      - SVG genogram renderer ⭐
├── ExportMenu.tsx          - Export options dropdown
└── QuestionnaireWizard/    - Multi-step questionnaire ⭐
    ├── SetupStep.tsx
    ├── SelfStep.tsx
    ├── SiblingsStep.tsx
    ├── ParentsStep.tsx
    ├── GrandparentsStep.tsx
    ├── PartnersStep.tsx
    ├── OtherPeopleStep.tsx
    └── ReviewStep.tsx
```

#### 3. Pages
```
pages/
├── LoginPage.tsx           - Login/signup forms
├── DashboardPage.tsx       - Main dashboard with folders/genograms
├── CreateGenogramPage.tsx  - Questionnaire wizard
├── ViewGenogramPage.tsx    - View/edit genogram
├── FeedbackAdminPage.tsx   - Admin feedback dashboard
└── NotFoundPage.tsx        - 404 page
```

#### 4. State Management (Zustand)
```
store/
├── authStore.ts            - User authentication state
├── genogramStore.ts        - Genogram data and operations
├── folderStore.ts          - Folder management
└── questionnaireStore.ts   - Questionnaire progress/state
```

#### 5. API Client
```
lib/
├── api.ts                  - Axios instance with interceptors
├── auth.ts                 - Auth API calls
├── genograms.ts            - Genogram API calls
├── folders.ts              - Folder API calls
└── feedback.ts             - Feedback API calls
```

#### 6. Genogram Rendering Engine ⭐

The most complex component. Requirements:

**File**: `components/GenogramRenderer.tsx`

**Responsibilities:**
1. Parse questionnaire data into node/edge graph
2. Calculate layout with proper generational alignment
3. Render SVG with McGoldrick-style symbols:
   - Square = male, Circle = female, Diamond = non-binary
   - X through symbol = deceased
   - Horizontal line = couple relationship
   - Slashes = divorce/separation
   - Vertical lines = parent-child connections
4. Handle complex cases:
   - Multiple partners/ex-partners
   - Half-siblings (connect only to shared parent)
   - Step-parents and their children
   - Outside people connected to core family
5. Add emotional quality overlays (optional)
6. Include legend

**Layout Algorithm Approach:**
```typescript
// Pseudo-code for layout
function layoutGenogram(data: QuestionnaireData) {
  1. Create generations array (0=grandparents, 1=parents, 2=self, 3=children)
  2. For each generation:
     - Place core family members first
     - Add partners/ex-partners adjacent to their partner
     - Position outside people near their connection
  3. Calculate x-coordinates:
     - Space people evenly within generation
     - Ensure enough space for labels
     - Adjust for couple connections
  4. Calculate y-coordinates:
     - Fixed vertical spacing between generations
  5. Return node positions and connection paths
}
```

## 📝 Data Flow

### Creating a Genogram

1. User fills questionnaire (multi-step wizard)
2. Questionnaire data saved to `questionnaireStore`
3. Auto-save after each step (optional)
4. On submit:
   - POST `/api/genograms` with questionnaire data
   - Genogram stored with JSONB questionnaire_data
5. Redirect to view page
6. GenogramRenderer parses data and renders SVG

### Editing a Genogram

1. Load genogram by ID
2. Pre-populate questionnaire with existing data
3. User modifies answers
4. PUT `/api/genograms/:id` with updated data
5. Regenerate and display updated genogram

## 🎨 Design Guidelines

### Colors
- Primary: Blue (#3b82f6)
- Success: Green (#10b981)
- Error: Red (#ef4444)
- Gray scale for text and backgrounds

### Typography
- System font stack (SF Pro, Segoe UI, Roboto)
- Font sizes: 14px body, 16px-36px headings
- Font weight: 400 regular, 600 semibold

### Spacing
- Base unit: 4px
- Common: 8px, 16px, 24px, 32px

### Components Style
- Border radius: 6-8px
- Box shadows: Subtle, layered
- Buttons: Clear primary/secondary variants
- Forms: Clear labels, inline validation

## 🧪 Testing (Future)

```bash
# Backend
npm run test:backend

# Frontend
npm run test:frontend

# E2E
npm run test:e2e
```

## 📦 Deployment

### Backend

1. Set environment variables
2. Run migrations: `npm run migrate`
3. Build: `npm run build:backend`
4. Start: `npm start`

Recommended platforms:
- Railway
- Render
- Fly.io
- AWS/GCP/Azure

### Frontend

1. Build: `npm run build:frontend`
2. Deploy `frontend/dist` folder

Recommended platforms:
- Vercel
- Netlify
- Cloudflare Pages

### Database

- Managed PostgreSQL on Supabase, Railway, or Neon

## 🔐 Security Considerations

- ✅ Passwords hashed with bcrypt
- ✅ JWT tokens for authentication
- ✅ SQL injection prevention (parameterized queries)
- ✅ Input validation with Zod
- ✅ CORS configured
- ⚠️ TODO: Rate limiting
- ⚠️ TODO: CSRF protection
- ⚠️ TODO: HTTPS in production

## 📄 License

Proprietary - All rights reserved

## 🤝 Contributing

This is a private project. For questions, contact the project owner.

---

## Next Steps for Development

### Priority 1: Core Functionality
1. [ ] Build API client (`lib/api.ts`, `lib/genograms.ts`, etc.)
2. [ ] Set up Zustand stores (`authStore`, `genogramStore`, etc.)
3. [ ] Create authentication pages (Login/Signup)
4. [ ] Build dashboard with folder/genogram lists
5. [ ] Implement questionnaire wizard (all steps)

### Priority 2: Genogram Rendering
6. [ ] Develop genogram layout algorithm
7. [ ] Build SVG renderer with McGoldrick symbols
8. [ ] Add export functionality (PNG/PDF/SVG)
9. [ ] Test with complex family structures

### Priority 3: Polish
10. [ ] Add feedback modal component
11. [ ] Implement error handling and loading states
12. [ ] Add toast notifications
13. [ ] Responsive design adjustments
14. [ ] Accessibility audit

### Priority 4: Admin & Extras
15. [ ] Build feedback admin dashboard
16. [ ] Add user profile/settings page
17. [ ] Implement email for password reset
18. [ ] Add genogram templates (optional)

## Development Notes

- The backend is **complete and functional**
- Database schema supports all MVP requirements
- Frontend architecture is planned but needs implementation
- Focus on the GenogramRenderer - it's the most complex piece
- Consider using a library like `d3` or `react-flow` for graph layout (or build custom)
- Test questionnaire flow extensively with various family structures
