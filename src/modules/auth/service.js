const { AppError } = require("../../lib/errors");
const { createToken, hashPassword, verifyPassword } = require("../../lib/security");
const {
  requireEmail,
  requireName,
  requirePassword,
  requireRole,
} = require("../../lib/validation");
const { createId, readDatabase, writeDatabase } = require("../../store/database");

function withoutPassword(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

function registerUser(input) {
  const db = readDatabase();
  const email = requireEmail(input.email);
  const password = requirePassword(input.password);
  const name = requireName(input.name);
  const role = requireRole(input.role);

  const existing = db.users.find((user) => user.email === email);
  if (existing) {
    throw new AppError(409, "User already exists");
  }

  const user = {
    id: createId("usr"),
    name,
    email,
    role,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  db.users.push(user);
  writeDatabase(db);

  const token = createToken({
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });

  return { user: withoutPassword(user), token };
}

function loginUser(input) {
  const db = readDatabase();
  const email = requireEmail(input.email);
  const password = requirePassword(input.password);
  const user = db.users.find((candidate) => candidate.email === email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = createToken({
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });

  return { user: withoutPassword(user), token };
}

function listUsers() {
  const db = readDatabase();
  return db.users.map(withoutPassword);
}

function findUserById(userId) {
  const db = readDatabase();
  const user = db.users.find((item) => item.id === userId);
  if (!user) {
    throw new AppError(404, "User not found");
  }
  return withoutPassword(user);
}

module.exports = { registerUser, loginUser, listUsers, findUserById };
