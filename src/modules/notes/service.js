const { AppError } = require("../../lib/errors");
const { validateNoteInput } = require("../../lib/validation");
const { createId, readDatabase, writeDatabase } = require("../../store/database");

function canAccessNote(user, note) {
  return user.role === "admin" || note.ownerId === user.id;
}

function listNotes(user) {
  const db = readDatabase();
  return db.notes.filter((note) => canAccessNote(user, note));
}

function getNoteById(user, noteId) {
  const db = readDatabase();
  const note = db.notes.find((item) => item.id === noteId);
  if (!note || !canAccessNote(user, note)) {
    throw new AppError(404, "Note not found");
  }
  return note;
}

function createNote(user, input) {
  const db = readDatabase();
  const payload = validateNoteInput(input);
  const note = {
    id: createId("note"),
    ownerId: user.id,
    title: payload.title,
    content: payload.content,
    status: payload.status || "draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.notes.push(note);
  writeDatabase(db);
  return note;
}

function updateNote(user, noteId, input) {
  const db = readDatabase();
  const note = db.notes.find((item) => item.id === noteId);
  if (!note || !canAccessNote(user, note)) {
    throw new AppError(404, "Note not found");
  }

  const payload = validateNoteInput(input, true);
  Object.assign(note, payload, { updatedAt: new Date().toISOString() });
  writeDatabase(db);
  return note;
}

function deleteNote(user, noteId) {
  const db = readDatabase();
  const index = db.notes.findIndex((item) => item.id === noteId);
  if (index === -1 || !canAccessNote(user, db.notes[index])) {
    throw new AppError(404, "Note not found");
  }
  const [deleted] = db.notes.splice(index, 1);
  writeDatabase(db);
  return deleted;
}

module.exports = { listNotes, getNoteById, createNote, updateNote, deleteNote };
