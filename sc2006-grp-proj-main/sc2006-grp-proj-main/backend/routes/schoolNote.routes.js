import express from 'express';
import { query } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { ApiError } from '../middleware/errorHandler.js';

const router = express.Router();

// Get user's database ID
const getUserDbId = async (keycloakId) => {
  const result = await query('SELECT id FROM users WHERE keycloak_id = $1', [keycloakId]);
  if (result.rows.length === 0) {
    throw new ApiError(404, 'User not found');
  }
  return result.rows[0].id;
};

// Create a note for a school
router.post('/school/:schoolId', authenticate, async (req, res, next) => {
  try {
    const { schoolId } = req.params;
    const { title, content } = req.body;
    const userId = await getUserDbId(req.user.id);

    if (!title || !content) {
      throw new ApiError(400, 'Title and content are required');
    }

    // Check if school exists
    const schoolCheck = await query('SELECT id FROM schools WHERE id = $1', [schoolId]);
    if (schoolCheck.rows.length === 0) {
      throw new ApiError(404, 'School not found');
    }

    const result = await query(
      `INSERT INTO school_notes (user_id, school_id, title, content)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, school_id, title, content, created_at, updated_at`,
      [userId, schoolId, title, content]
    );

    res.status(201).json({
      id: result.rows[0].id,
      userId: result.rows[0].user_id,
      schoolId: result.rows[0].school_id,
      title: result.rows[0].title,
      content: result.rows[0].content,
      createdAt: result.rows[0].created_at,
      updatedAt: result.rows[0].updated_at
    });
  } catch (error) {
    next(error);
  }
});

// Update a note
router.put('/:noteId', authenticate, async (req, res, next) => {
  try {
    const { noteId } = req.params;
    const { title, content } = req.body;
    const userId = await getUserDbId(req.user.id);

    if (!title || !content) {
      throw new ApiError(400, 'Title and content are required');
    }

    const result = await query(
      `UPDATE school_notes
       SET title = $1, content = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3 AND user_id = $4
       RETURNING id, user_id, school_id, title, content, created_at, updated_at`,
      [title, content, noteId, userId]
    );

    if (result.rows.length === 0) {
      throw new ApiError(404, 'Note not found or unauthorized');
    }

    res.json({
      id: result.rows[0].id,
      userId: result.rows[0].user_id,
      schoolId: result.rows[0].school_id,
      title: result.rows[0].title,
      content: result.rows[0].content,
      createdAt: result.rows[0].created_at,
      updatedAt: result.rows[0].updated_at
    });
  } catch (error) {
    next(error);
  }
});

// Delete a note
router.delete('/:noteId', authenticate, async (req, res, next) => {
  try {
    const { noteId } = req.params;
    const userId = await getUserDbId(req.user.id);

    const result = await query(
      'DELETE FROM school_notes WHERE id = $1 AND user_id = $2 RETURNING id',
      [noteId, userId]
    );

    if (result.rows.length === 0) {
      throw new ApiError(404, 'Note not found or unauthorized');
    }

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Get a note by ID
router.get('/:noteId', authenticate, async (req, res, next) => {
  try {
    const { noteId } = req.params;
    const userId = await getUserDbId(req.user.id);

    const result = await query(
      'SELECT * FROM school_notes WHERE id = $1 AND user_id = $2',
      [noteId, userId]
    );

    if (result.rows.length === 0) {
      throw new ApiError(404, 'Note not found');
    }

    const note = result.rows[0];
    res.json({
      id: note.id,
      userId: note.user_id,
      schoolId: note.school_id,
      title: note.title,
      content: note.content,
      createdAt: note.created_at,
      updatedAt: note.updated_at
    });
  } catch (error) {
    next(error);
  }
});

// Get all notes for a school
router.get('/school/:schoolId', authenticate, async (req, res, next) => {
  try {
    const { schoolId } = req.params;
    const userId = await getUserDbId(req.user.id);

    const result = await query(
      'SELECT * FROM school_notes WHERE school_id = $1 AND user_id = $2 ORDER BY updated_at DESC',
      [schoolId, userId]
    );

    const notes = result.rows.map(note => ({
      id: note.id,
      userId: note.user_id,
      schoolId: note.school_id,
      title: note.title,
      content: note.content,
      createdAt: note.created_at,
      updatedAt: note.updated_at
    }));

    res.json(notes);
  } catch (error) {
    next(error);
  }
});

// Get all notes for current user
router.get('/', authenticate, async (req, res, next) => {
  try {
    const userId = await getUserDbId(req.user.id);

    const result = await query(
      `SELECT sn.*, s.school_name
       FROM school_notes sn
       INNER JOIN schools s ON sn.school_id = s.id
       WHERE sn.user_id = $1
       ORDER BY sn.updated_at DESC`,
      [userId]
    );

    const notes = result.rows.map(note => ({
      id: note.id,
      userId: note.user_id,
      schoolId: note.school_id,
      schoolName: note.school_name,
      title: note.title,
      content: note.content,
      createdAt: note.created_at,
      updatedAt: note.updated_at
    }));

    res.json(notes);
  } catch (error) {
    next(error);
  }
});

// Get note count for a school
router.get('/school/:schoolId/count', authenticate, async (req, res, next) => {
  try {
    const { schoolId } = req.params;
    const userId = await getUserDbId(req.user.id);

    const result = await query(
      'SELECT COUNT(*) FROM school_notes WHERE school_id = $1 AND user_id = $2',
      [schoolId, userId]
    );

    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    next(error);
  }
});

export default router;
