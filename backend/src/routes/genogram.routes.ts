import { Router } from 'express';
import { z } from 'zod';
import pool from '../db/connection.js';
import { authenticate, AuthRequest } from '../middleware/auth.middleware.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Validation schema
const createGenogramSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  generations: z.enum(['3', '4']).or(z.number().int().min(3).max(4)),
  folderId: z.string().uuid().optional(),
  questionnaireData: z.record(z.any()),
});

const updateGenogramSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  folderId: z.string().uuid().nullable().optional(),
  questionnaireData: z.record(z.any()).optional(),
});

// GET /api/genograms - List all genograms for user
router.get('/', async (req: AuthRequest, res) => {
  try {
    const { folderId } = req.query;
    
    let query = `
      SELECT g.id, g.title, g.description, g.generations, g.folder_id, 
             g.created_at, g.updated_at, f.name as folder_name
      FROM genograms g
      LEFT JOIN folders f ON g.folder_id = f.id
      WHERE g.user_id = $1
    `;
    
    const params: any[] = [req.user!.userId];
    
    if (folderId) {
      query += ' AND g.folder_id = $2';
      params.push(folderId);
    } else if (folderId === null || folderId === 'null') {
      query += ' AND g.folder_id IS NULL';
    }
    
    query += ' ORDER BY g.updated_at DESC';
    
    const result = await pool.query(query, params);
    
    res.json(
      result.rows.map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        generations: row.generations,
        folderId: row.folder_id,
        folderName: row.folder_name,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }))
    );
  } catch (error) {
    console.error('List genograms error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/genograms/:id - Get single genogram with full data
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      `SELECT g.*, f.name as folder_name
       FROM genograms g
       LEFT JOIN folders f ON g.folder_id = f.id
       WHERE g.id = $1 AND g.user_id = $2`,
      [id, req.user!.userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Genogram not found' });
    }
    
    const genogram = result.rows[0];
    
    res.json({
      id: genogram.id,
      userId: genogram.user_id,
      title: genogram.title,
      description: genogram.description,
      generations: genogram.generations,
      folderId: genogram.folder_id,
      folderName: genogram.folder_name,
      questionnaireData: genogram.questionnaire_data,
      createdAt: genogram.created_at,
      updatedAt: genogram.updated_at,
    });
  } catch (error) {
    console.error('Get genogram error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/genograms - Create new genogram
router.post('/', async (req: AuthRequest, res) => {
  try {
    const data = createGenogramSchema.parse(req.body);
    
    // Convert generations to number if string
    const generations = typeof data.generations === 'string' 
      ? parseInt(data.generations) 
      : data.generations;
    
    const result = await pool.query(
      `INSERT INTO genograms (user_id, folder_id, title, description, generations, questionnaire_data)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, title, description, generations, folder_id, created_at, updated_at`,
      [
        req.user!.userId,
        data.folderId || null,
        data.title,
        data.description || null,
        generations,
        JSON.stringify(data.questionnaireData),
      ]
    );
    
    const genogram = result.rows[0];
    
    res.status(201).json({
      id: genogram.id,
      title: genogram.title,
      description: genogram.description,
      generations: genogram.generations,
      folderId: genogram.folder_id,
      questionnaireData: data.questionnaireData,
      createdAt: genogram.created_at,
      updatedAt: genogram.updated_at,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Create genogram error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/genograms/:id - Update genogram
router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const data = updateGenogramSchema.parse(req.body);
    
    // Check ownership
    const checkResult = await pool.query(
      'SELECT id FROM genograms WHERE id = $1 AND user_id = $2',
      [id, req.user!.userId]
    );
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Genogram not found' });
    }
    
    // Build update query dynamically
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (data.title !== undefined) {
      updates.push(`title = $${paramIndex++}`);
      values.push(data.title);
    }
    
    if (data.description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(data.description);
    }
    
    if (data.folderId !== undefined) {
      updates.push(`folder_id = $${paramIndex++}`);
      values.push(data.folderId);
    }
    
    if (data.questionnaireData !== undefined) {
      updates.push(`questionnaire_data = $${paramIndex++}`);
      values.push(JSON.stringify(data.questionnaireData));
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }
    
    values.push(id);
    
    const result = await pool.query(
      `UPDATE genograms 
       SET ${updates.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING id, title, description, generations, folder_id, questionnaire_data, created_at, updated_at`,
      values
    );
    
    const genogram = result.rows[0];
    
    res.json({
      id: genogram.id,
      title: genogram.title,
      description: genogram.description,
      generations: genogram.generations,
      folderId: genogram.folder_id,
      questionnaireData: genogram.questionnaire_data,
      createdAt: genogram.created_at,
      updatedAt: genogram.updated_at,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Update genogram error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/genograms/:id/duplicate - Duplicate a genogram
router.post('/:id/duplicate', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    
    const original = await pool.query(
      'SELECT * FROM genograms WHERE id = $1 AND user_id = $2',
      [id, req.user!.userId]
    );
    
    if (original.rows.length === 0) {
      return res.status(404).json({ error: 'Genogram not found' });
    }
    
    const genogram = original.rows[0];
    
    const result = await pool.query(
      `INSERT INTO genograms (user_id, folder_id, title, description, generations, questionnaire_data)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, title, description, generations, folder_id, questionnaire_data, created_at, updated_at`,
      [
        req.user!.userId,
        genogram.folder_id,
        `${genogram.title} (Copy)`,
        genogram.description,
        genogram.generations,
        genogram.questionnaire_data,
      ]
    );
    
    const newGenogram = result.rows[0];
    
    res.status(201).json({
      id: newGenogram.id,
      title: newGenogram.title,
      description: newGenogram.description,
      generations: newGenogram.generations,
      folderId: newGenogram.folder_id,
      questionnaireData: newGenogram.questionnaire_data,
      createdAt: newGenogram.created_at,
      updatedAt: newGenogram.updated_at,
    });
  } catch (error) {
    console.error('Duplicate genogram error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/genograms/:id - Delete genogram
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'DELETE FROM genograms WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user!.userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Genogram not found' });
    }
    
    res.json({ message: 'Genogram deleted successfully' });
  } catch (error) {
    console.error('Delete genogram error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
