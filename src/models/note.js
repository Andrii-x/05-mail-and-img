import mongoose from 'mongoose';
import { NOTE_TAGS } from '../constants/tags.js';

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
    },
    tag: {
      type: String,
      enum: NOTE_TAGS,
      default: 'Todo',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true, versionKey: false },
);

const Note = mongoose.model('Note', noteSchema);

export default Note;