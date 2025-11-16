import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/Button';
import { Spinner } from '@/components/Spinner';
import { GenogramRenderer } from '@/components/GenogramRenderer';
import { useGenogramStore } from '@/store/genogramStore';
import { useAuthStore } from '@/store/authStore';
import { exportToPNG, exportToPDF, exportToSVG } from '@/lib/export';
import { Genogram } from '@/types/genogram.types';
import styles from './ViewGenogramPage.module.css';

export default function ViewGenogramPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { currentGenogram, fetchGenogram, isLoading } = useGenogramStore();
  const [localGenogram, setLocalGenogram] = useState<Genogram | null>(null);
  const genogramRef = useRef<HTMLDivElement>(null);
  
  const isLocalGenogram = location.pathname.includes('/local/');
  
  useEffect(() => {
    if (id) {
      if (isLocalGenogram) {
        // Load from localStorage
        const savedGenograms = JSON.parse(localStorage.getItem('local_genograms') || '[]');
        const genogram = savedGenograms.find((g: any) => g.id === id);
        if (genogram) {
          setLocalGenogram(genogram);
        }
      } else {
        // Load from server
        fetchGenogram(id);
      }
    }
  }, [id, isLocalGenogram]);
  
  const genogram = isLocalGenogram ? localGenogram : currentGenogram;
  
  const handleExport = async (format: 'png' | 'pdf' | 'svg') => {
    if (!genogramRef.current || !genogram) return;
    
    const filename = genogram.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    
    try {
      if (format === 'png') {
        await exportToPNG(genogramRef.current, filename);
      } else if (format === 'pdf') {
        await exportToPDF(genogramRef.current, filename);
      } else if (format === 'svg') {
        const svg = genogramRef.current.querySelector('svg');
        if (svg) {
          exportToSVG(svg, filename);
        }
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    }
  };
  
  if (!isLocalGenogram && isLoading) {
    return (
      <Layout>
        <div className={styles.loading}>
          <Spinner size="lg" />
        </div>
      </Layout>
    );
  }
  
  if (!genogram) {
    return (
      <Layout>
        <div className={styles.error}>
          <h2>Genogram not found</h2>
          <Button onClick={() => navigate('/')}>Back to Home</Button>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      {isLocalGenogram && !user && (
        <div className={styles.notice}>
          💡 <strong>Sign in to save this genogram permanently</strong> and access it from any device. 
          <Link to="/login" style={{ marginLeft: '1rem' }}>
            <Button size="sm">Sign In</Button>
          </Link>
        </div>
      )}
      
      <div className={styles.header}>
        <div>
          <h1>{genogram.title}</h1>
          {genogram.description && <p>{genogram.description}</p>}
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => handleExport('png')}>
            Export PNG
          </Button>
          <Button variant="secondary" onClick={() => handleExport('pdf')}>
            Export PDF
          </Button>
          <Button variant="secondary" onClick={() => handleExport('svg')}>
            Export SVG
          </Button>
        </div>
      </div>
      
      <div ref={genogramRef} className={styles.genogramContainer}>
        <GenogramRenderer data={genogram.questionnaireData} width={1200} height={900} />
      </div>
      
      <div className={styles.info}>
        <p><strong>Generations:</strong> {genogram.generations}</p>
        <p><strong>Created:</strong> {new Date(genogram.createdAt).toLocaleString()}</p>
        {genogram.updatedAt && (
          <p><strong>Last Updated:</strong> {new Date(genogram.updatedAt).toLocaleString()}</p>
        )}
      </div>
    </Layout>
  );
}
