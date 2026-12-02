import express from 'express';
import * as notesController from '../controllers/notesController.js';
import authenticate from '../middleware/authenticate.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  validateCreateNote,
  validateNoteId,
  validateNoteQuery,
  validateUpdateNote,
} from '../validations/notesValidation.js';

const router = express.Router();

router.use(authenticate);
router.get('/', validateNoteQuery, asyncHandler(notesController.getNotes));
router.get(
  '/:noteId',
  validateNoteId,
  asyncHandler(notesController.getNoteById),
);
router.post('/', validateCreateNote, asyncHandler(notesController.createNote));
router.patch(
  '/:noteId',
  validateNoteId,
  validateUpdateNote,
  asyncHandler(notesController.updateNote),
);
router.delete(
  '/:noteId',
  validateNoteId,
  asyncHandler(notesController.deleteNote),
);

export default router;