import { Router } from 'express';
import { z } from 'zod';
import pool from '../db/connection.js';
import { optionalAuth, AuthRequest } from '../middleware/auth.middleware.js';

const router = Router();

// Validation schemas
const submitFeedbackSchema = z.object({
  feedbackType: z.enum(['bug', 'feature', 'general']),
  message: z.string().min(1).max(5000),
  genogramId: z.string().uuid().optional(),
  pageUrl: z.string().url().optional(),
});

const updateFeedbackStatusSchema = z.object({
  status: z.enum(['new', 'in-review', 'resolved', 'dismissed']),
  adminNotes: z.string().optional(),
});

// POST /api/feedback - Submit feedback (optional auth)
router.post('/', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const data = submitFeedbackSchema.parse(req.body);
    const userAgent = req.headers['user-agent'];

    const result = await pool.query(
      `INSERT INTO feedback (user_id, genogram_id, feedback_type, message, page_url, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, feedback_type, message, created_at`,
      [
        req.user?.userId || null,
        data.genogramId || null,
        data.feedbackType,
        data.message,
        data.pageUrl || null,
        userAgent || null,
      ]
    );

    const feedback = result.rows[0];

    res.status(201).json({
      id: feedback.id,
      feedbackType: feedback.feedback_type,
      message: feedback.message,
      createdAt: feedback.created_at,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Submit feedback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/feedback - List all feedback (admin only - simplified for MVP)
// TODO: Add proper admin authentication
router.get('/', async (req, res) => {
  try {
    const { status, type } = req.query;

    let query = `
      SELECT f.*, u.email as user_email, g.title as genogram_title
      FROM feedback f
      LEFT JOIN users u ON f.user_id = u.id
      LEFT JOIN genograms g ON f.genogram_id = g.id
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramIndex = 1;

    if (status) {
      query += ` AND f.status = $${paramIndex++}`;
      params.push(status);
    }

    if (type) {
      query += ` AND f.feedback_type = $${paramIndex++}`;
      params.push(type);
    }

    query += ' ORDER BY f.created_at DESC';

    const result = await pool.query(query, params);

    res.json(
      result.rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        userEmail: row.user_email,
        genogramId: row.genogram_id,
        genogramTitle: row.genogram_title,
        feedbackType: row.feedback_type,
        message: row.message,
        pageUrl: row.page_url,
        userAgent: row.user_agent,
        status: row.status,
        adminNotes: row.admin_notes,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }))
    );
  } catch (error) {
    console.error('List feedback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/feedback/:id - Get single feedback item
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT f.*, u.email as user_email, g.title as genogram_title
       FROM feedback f
       LEFT JOIN users u ON f.user_id = u.id
       LEFT JOIN genograms g ON f.genogram_id = g.id
       WHERE f.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    const row = result.rows[0];

    res.json({
      id: row.id,
      userId: row.user_id,
      userEmail: row.user_email,
      genogramId: row.genogram_id,
      genogramTitle: row.genogram_title,
      feedbackType: row.feedback_type,
      message: row.message,
      pageUrl: row.page_url,
      userAgent: row.user_agent,
      status: row.status,
      adminNotes: row.admin_notes,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/feedback/:id - Update feedback status (admin only)
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = updateFeedbackStatusSchema.parse(req.body);

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.status !== undefined) {
      updates.push(`status = $${paramIndex++}`);
      values.push(data.status);
    }

    if (data.adminNotes !== undefined) {
      updates.push(`admin_notes = $${paramIndex++}`);
      values.push(data.adminNotes);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id);

    const result = await pool.query(
      `UPDATE feedback 
       SET ${updates.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    const row = result.rows[0];

    res.json({
      id: row.id,
      status: row.status,
      adminNotes: row.admin_notes,
      updatedAt: row.updated_at,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Update feedback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
