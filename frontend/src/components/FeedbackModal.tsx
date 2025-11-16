import { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Select } from './Select';
import { Textarea } from './Textarea';
import { feedbackApi } from '@/lib/feedback';
import styles from './FeedbackModal.module.css';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FeedbackModal({ isOpen, onClose }: FeedbackModalProps) {
  const [feedbackType, setFeedbackType] = useState<'bug' | 'feature' | 'general'>('general');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      await feedbackApi.submit({
        feedbackType,
        message,
        pageUrl: window.location.href,
      });
      
      setSubmitted(true);
      setMessage('');
      
      // Auto-close after 2 seconds
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleClose = () => {
    if (!isSubmitting) {
      setSubmitted(false);
      setError('');
      setMessage('');
      onClose();
    }
  };
  
  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Send Feedback">
      {submitted ? (
        <div className={styles.success}>
          <div className={styles.successIcon}>✓</div>
          <h3>Thank you!</h3>
          <p>Your feedback has been submitted.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <p className={styles.description}>
            We'd love to hear your thoughts, questions, or bug reports!
          </p>
          
          <Select
            label="Feedback Type"
            value={feedbackType}
            onChange={(e) => setFeedbackType(e.target.value as any)}
            options={[
              { value: 'general', label: 'General Feedback' },
              { value: 'bug', label: 'Bug Report' },
              { value: 'feature', label: 'Feature Request' },
            ]}
          />
          
          <Textarea
            label="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            placeholder="Tell us what's on your mind..."
            rows={6}
          />
          
          {error && <div className={styles.error}>{error}</div>}
          
          <div className={styles.actions}>
            <Button type="submit" isLoading={isSubmitting}>
              Submit Feedback
            </Button>
            <Button type="button" variant="secondary" onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
