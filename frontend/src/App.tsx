import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CreateGenogramPage from './pages/CreateGenogramPage';
import FullCreateGenogramPage from './pages/FullCreateGenogramPage';
import ViewGenogramPage from './pages/ViewGenogramPage';
import { Spinner } from './components/Spinner';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuthStore();
  
  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spinner size="lg" />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

function App() {
  const { fetchUser, user } = useAuthStore();
  
  useEffect(() => {
    fetchUser();
  }, [fetchUser]);
  
  return (
    <BrowserRouter>
      <Routes>
        {/* Public homepage with questionnaire */}
        <Route path="/" element={<HomePage />} />
        
        <Route 
          path="/login" 
          element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} 
        />
        
        {/* Protected routes - require authentication */}
        <Route
          path="/dashboard"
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
          path="/create/full"
          element={
            <ProtectedRoute>
              <FullCreateGenogramPage />
            </ProtectedRoute>
          }
        />
        
        {/* View genogram - supports both local and server-saved */}
        <Route path="/genogram/:id" element={<ViewGenogramPage />} />
        <Route path="/genogram/local/:id" element={<ViewGenogramPage />} />
        
        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
