import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Select } from '@/components/Select';
import { Card } from '@/components/Card';
import { useGenogramStore } from '@/store/genogramStore';
import { useQuestionnaireStore } from '@/store/questionnaireStore';
import { PersonData } from '@/types/genogram.types';

export default function CreateGenogramPage() {
  const navigate = useNavigate();
  const { createGenogram, isLoading } = useGenogramStore();
  const { data, updateData } = useQuestionnaireStore();
  
  const [title, setTitle] = useState('');
  const [generations, setGenerations] = useState<3 | 4>(3);
  const [selfName, setSelfName] = useState('');
  const [selfGender, setSelfGender] = useState<'male' | 'female' | 'non-binary'>('male');
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const self: PersonData = {
      fullName: selfName,
      gender: selfGender,
      isAlive: true,
    };
    
    const questionnaireData = {
      generations,
      includeChildren: false,
      includePartners: false,
      self,
      siblings: [],
      partners: [],
      otherPeople: [],
    };
    
    try {
      const genogram = await createGenogram({
        title,
        generations,
        questionnaireData,
      });
      
      navigate(`/genogram/${genogram.id}`);
    } catch (error) {
      console.error('Failed to create genogram:', error);
    }
  };
  
  return (
    <Layout>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1>Create New Genogram</h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xl)' }}>
          Start by providing basic information. You can add more details later.
        </p>
        
        <Card>
          <form onSubmit={handleSubmit}>
            <Input
              label="Genogram Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g., My Family Tree, Smith Family"
            />
            
            <Select
              label="Number of Generations"
              value={generations.toString()}
              onChange={(e) => setGenerations(parseInt(e.target.value) as 3 | 4)}
              options={[
                { value: '3', label: '3 Generations (Parents → You → Children)' },
                { value: '4', label: '4 Generations (Grandparents → Parents → You → Children)' },
              ]}
            />
            
            <h3>Your Information</h3>
            
            <Input
              label="Your Name"
              value={selfName}
              onChange={(e) => setSelfName(e.target.value)}
              required
              placeholder="Your full name"
            />
            
            <Select
              label="Your Gender"
              value={selfGender}
              onChange={(e) => setSelfGender(e.target.value as any)}
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
                { value: 'non-binary', label: 'Non-binary' },
              ]}
            />
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: 'var(--spacing-xl)' }}>
              <Button type="submit" isLoading={isLoading}>
                Create Genogram
              </Button>
              <Button type="button" variant="secondary" onClick={() => navigate('/')}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
        
        <p style={{ marginTop: 'var(--spacing-lg)', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
          Note: This is a simplified version. For complex family structures with siblings, multiple partners, and children,
          use the <a href="/create/full" style={{ color: 'var(--color-primary)' }}>Full Wizard</a>.
        </p>
      </div>
    </Layout>
  );
}
