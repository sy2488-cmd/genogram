import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Card } from '@/components/Card';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const navigate = useNavigate();
  
  const { login, signup, error, isLoading, clearError } = useAuthStore();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    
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
  
  const toggleMode = () => {
    setIsSignup(!isSignup);
    clearError();
  };
  
  return (
    <div className={styles.container}>
      <Card className={styles.card}>
        <h1>{isSignup ? 'Sign Up' : 'Log In'}</h1>
        <p className={styles.subtitle}>
          {isSignup
            ? 'Create an account to start building genograms'
            : 'Welcome back! Please log in to continue'}
        </p>
        
        {error && <div className={styles.error}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          {isSignup && (
            <Input
              label="Name (optional)"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          )}
          
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="your@email.com"
          />
          
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
            minLength={8}
          />
          
          <Button type="submit" isLoading={isLoading} className={styles.submitButton}>
            {isSignup ? 'Sign Up' : 'Log In'}
          </Button>
        </form>
        
        <button className={styles.toggle} onClick={toggleMode}>
          {isSignup
            ? 'Already have an account? Log in'
            : "Don't have an account? Sign up"}
        </button>
      </Card>
    </div>
  );
}
