import { Router } from 'express';
import { z } from 'zod';
import pool from '../db/connection.js';
import { authenticate, AuthRequest } from '../middleware/auth.middleware.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Validation schemas
const createFolderSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
});

const updateFolderSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
});

// GET /api/folders - List all folders for user
router.get('/', async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      `SELECT f.*, COUNT(g.id) as genogram_count
       FROM folders f
       LEFT JOIN genograms g ON f.id = g.folder_id
       WHERE f.user_id = $1
       GROUP BY f.id
       ORDER BY f.updated_at DESC`,
      [req.user!.userId]
    );

    res.json(
      result.rows.map((row) => ({
        id: row.id,
        name: row.name,
        description: row.description,
        genogramCount: parseInt(row.genogram_count),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }))
    );
  } catch (error) {
    console.error('List folders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/folders/:id - Get single folder
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT f.*, COUNT(g.id) as genogram_count
       FROM folders f
       LEFT JOIN genograms g ON f.id = g.folder_id
       WHERE f.id = $1 AND f.user_id = $2
       GROUP BY f.id`,
      [id, req.user!.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    const folder = result.rows[0];

    res.json({
      id: folder.id,
      name: folder.name,
      description: folder.description,
      genogramCount: parseInt(folder.genogram_count),
      createdAt: folder.created_at,
      updatedAt: folder.updated_at,
    });
  } catch (error) {
    console.error('Get folder error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/folders - Create new folder
router.post('/', async (req: AuthRequest, res) => {
  try {
    const data = createFolderSchema.parse(req.body);

    const result = await pool.query(
      `INSERT INTO folders (user_id, name, description)
       VALUES ($1, $2, $3)
       RETURNING id, name, description, created_at, updated_at`,
      [req.user!.userId, data.name, data.description || null]
    );

    const folder = result.rows[0];

    res.status(201).json({
      id: folder.id,
      name: folder.name,
      description: folder.description,
      genogramCount: 0,
      createdAt: folder.created_at,
      updatedAt: folder.updated_at,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Create folder error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/folders/:id - Update folder
router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const data = updateFolderSchema.parse(req.body);

    // Check ownership
    const checkResult = await pool.query(
      'SELECT id FROM folders WHERE id = $1 AND user_id = $2',
      [id, req.user!.userId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    // Build update query
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }

    if (data.description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(data.description);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id);

    const result = await pool.query(
      `UPDATE folders 
       SET ${updates.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING id, name, description, created_at, updated_at`,
      values
    );

    const folder = result.rows[0];

    res.json({
      id: folder.id,
      name: folder.name,
      description: folder.description,
      createdAt: folder.created_at,
      updatedAt: folder.updated_at,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Update folder error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/folders/:id - Delete folder
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    // Check if folder has genograms
    const genogramCheck = await pool.query(
      'SELECT COUNT(*) as count FROM genograms WHERE folder_id = $1',
      [id]
    );

    const count = parseInt(genogramCheck.rows[0].count);

    if (count > 0) {
      return res.status(400).json({
        error: 'Cannot delete folder with genograms',
        message: 'Please move or delete all genograms in this folder first',
      });
    }

    const result = await pool.query(
      'DELETE FROM folders WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user!.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    res.json({ message: 'Folder deleted successfully' });
  } catch (error) {
    console.error('Delete folder error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
