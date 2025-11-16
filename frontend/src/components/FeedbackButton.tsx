import { useState } from 'react';
import { FeedbackModal } from './FeedbackModal';
import styles from './FeedbackButton.module.css';

export function FeedbackButton() {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <>
      <button
        className={styles.button}
        onClick={() => setIsOpen(true)}
        title="Send Feedback"
      >
        💬 Feedback
      </button>
      
      <FeedbackModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
