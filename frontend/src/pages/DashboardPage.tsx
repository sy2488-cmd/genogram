import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Modal } from '@/components/Modal';
import { Input } from '@/components/Input';
import { Spinner } from '@/components/Spinner';
import { useGenogramStore } from '@/store/genogramStore';
import { useFolderStore } from '@/store/folderStore';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { genograms, fetchGenograms, deleteGenogram, isLoading } = useGenogramStore();
  const { folders, fetchFolders, createFolder } = useFolderStore();
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string | undefined>();
  
  useEffect(() => {
    fetchGenograms();
    fetchFolders();
  }, []);
  
  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createFolder({ name: folderName });
      setFolderName('');
      setShowCreateFolder(false);
    } catch (error) {
      console.error('Failed to create folder:', error);
    }
  };
  
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this genogram?')) {
      try {
        await deleteGenogram(id);
      } catch (error) {
        console.error('Failed to delete genogram:', error);
      }
    }
  };
  
  const filteredGenograms = selectedFolder
    ? genograms.filter((g) => g.folderId === selectedFolder)
    : genograms;
  
  return (
    <Layout>
      <div className={styles.header}>
        <h1>My Genograms</h1>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => setShowCreateFolder(true)}>
            New Folder
          </Button>
          <Link to="/create">
            <Button variant="secondary">Quick Create</Button>
          </Link>
          <Link to="/create/full">
            <Button>Create Genogram (Full)</Button>
          </Link>
        </div>
      </div>
      
      <div className={styles.filters}>
        <button
          className={!selectedFolder ? styles.activeFilter : ''}
          onClick={() => setSelectedFolder(undefined)}
        >
          All Genograms ({genograms.length})
        </button>
        {folders.map((folder) => (
          <button
            key={folder.id}
            className={selectedFolder === folder.id ? styles.activeFilter : ''}
            onClick={() => setSelectedFolder(folder.id)}
          >
            {folder.name} ({genograms.filter((g) => g.folderId === folder.id).length})
          </button>
        ))}
      </div>
      
      {isLoading ? (
        <div className={styles.loading}>
          <Spinner />
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredGenograms.length === 0 ? (
            <Card>
              <p>No genograms yet. Create your first one!</p>
            </Card>
          ) : (
            filteredGenograms.map((genogram) => (
              <Card key={genogram.id} className={styles.genogramCard}>
                <h3>{genogram.title}</h3>
                {genogram.description && <p>{genogram.description}</p>}
                <div className={styles.meta}>
                  <span>{genogram.generations} generations</span>
                  <span>Updated: {new Date(genogram.updatedAt).toLocaleDateString()}</span>
                </div>
                <div className={styles.cardActions}>
                  <Link to={`/genogram/${genogram.id}`}>
                    <Button size="sm">View</Button>
                  </Link>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(genogram.id)}>
                    Delete
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
      
      <Modal isOpen={showCreateFolder} onClose={() => setShowCreateFolder(false)} title="Create Folder">
        <form onSubmit={handleCreateFolder}>
          <Input
            label="Folder Name"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            required
            placeholder="e.g., Clients, Family History"
          />
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <Button type="submit">Create</Button>
            <Button type="button" variant="secondary" onClick={() => setShowCreateFolder(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
