import { Router } from 'express';
import {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
} from '../controllers/notesController.js';
import authenticate from '../middleware/authenticate.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  validateCreateNote,
  validateNoteId,
  validateNoteQuery,
  validateUpdateNote,
} from '../validations/notesValidation.js';

const router = Router();

router.use(authenticate);
router.get('/notes', validateNoteQuery, asyncHandler(getNotes));
router.get(
  '/notes/:noteId',
  validateNoteId,
  asyncHandler(getNoteById),
);
router.post('/notes', validateCreateNote, asyncHandler(createNote));
router.patch(
  '/notes/:noteId',
  validateNoteId,
  validateUpdateNote,
  asyncHandler(updateNote),
);
router.delete(
  '/notes/:noteId',
  validateNoteId,
  asyncHandler(deleteNote),
);

export default router;