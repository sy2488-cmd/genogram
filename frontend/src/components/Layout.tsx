import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { FeedbackButton } from './FeedbackButton';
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
            {user && <span className={styles.userEmail}>{user.email}</span>}
            <button onClick={logout} className={styles.logoutButton}>
              Logout
            </button>
          </nav>
        </div>
      </header>
      <main className={styles.main}>
        <div className="container">{children}</div>
      </main>
      <footer className={styles.footer}>
        <p>&copy; 2025 Genogram App. Your family data is private and secure.</p>
      </footer>
      <FeedbackButton />
    </div>
  );
}
