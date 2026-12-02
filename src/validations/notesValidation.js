import { celebrate, Joi, Segments } from 'celebrate';
import { NOTE_TAGS } from '../constants/tags.js';

const noteFields = {
  title: Joi.string().trim().min(1).max(120),
  content: Joi.string().trim().min(1),
  tag: Joi.string().valid(...NOTE_TAGS),
};

export const validateCreateNote = celebrate({
  [Segments.BODY]: Joi.object({
    title: noteFields.title.required(),
    content: noteFields.content.required(),
    tag: noteFields.tag.default('Todo'),
  }).required(),
});

export const validateUpdateNote = celebrate({
  [Segments.BODY]: Joi.object(noteFields).min(1).required(),
});

export const validateNoteId = celebrate({
  [Segments.PARAMS]: Joi.object({
    noteId: Joi.string().hex().length(24).required(),
  }),
});

export const validateNoteQuery = celebrate({
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    perPage: Joi.number().integer().min(1).max(100).default(20),
    tag: Joi.string().valid(...NOTE_TAGS),
    search: Joi.string().trim().allow(''),
  }),
});