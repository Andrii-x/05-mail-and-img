import createHttpError from 'http-errors';
import Note from '../models/note.js';

export async function getNotes(req, res) {
  const { page, perPage, tag, search } = req.query;
  const filter = { userId: req.user._id };
  if (tag) filter.tag = tag;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
    ];
  }

  const [notes, totalItems] = await Promise.all([
    Note.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage),
    Note.countDocuments(filter),
  ]);

  res.status(200).json({
    notes,
    page,
    perPage,
    totalItems,
    totalPages: Math.ceil(totalItems / perPage),
    hasPreviousPage: page > 1,
    hasNextPage: page * perPage < totalItems,
  });
}

export async function getNoteById(req, res) {
  const note = await Note.findOne({
    _id: req.params.noteId,
    userId: req.user._id,
  });
  if (!note) throw createHttpError(404, 'Note not found');

  res.status(200).json(note);
}

export async function createNote(req, res) {
  const note = await Note.create({ ...req.body, userId: req.user._id });
  res.status(201).json(note);
}

export async function updateNote(req, res) {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.noteId, userId: req.user._id },
    req.body,
    { returnDocument: 'after', runValidators: true },
  );
  if (!note) throw createHttpError(404, 'Note not found');

  res.status(200).json(note);
}

export async function deleteNote(req, res) {
  const note = await Note.findOneAndDelete({
    _id: req.params.noteId,
    userId: req.user._id,
  });
  if (!note) throw createHttpError(404, 'Note not found');

  res.status(200).json({ message: 'Note deleted successfully' });
}