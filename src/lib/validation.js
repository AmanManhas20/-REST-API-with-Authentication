const { AppError } = require("./errors");

function sanitizeText(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim();
}

function requireEmail(value) {
  const email = sanitizeText(value).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError(400, "A valid email is required");
  }
  return email;
}

function requirePassword(value) {
  const password = String(value || "");
  if (password.length < 8) {
    throw new AppError(400, "Password must be at least 8 characters");
  }
  return password;
}

function requireName(value) {
  const name = sanitizeText(value);
  if (!name || name.length < 2) {
    throw new AppError(400, "Name must be at least 2 characters");
  }
  return name.slice(0, 80);
}

function requireRole(value) {
  const role = sanitizeText(value || "user").toLowerCase();
  if (!["user", "admin"].includes(role)) {
    throw new AppError(400, "Role must be either user or admin");
  }
  return role;
}

function validateNoteInput(input, isPatch = false) {
  const title = input.title === undefined ? undefined : sanitizeText(input.title);
  const content =
    input.content === undefined ? undefined : sanitizeText(input.content);
  const status =
    input.status === undefined ? undefined : sanitizeText(input.status).toLowerCase();

  if (!isPatch || title !== undefined) {
    if (!title || title.length < 3) {
      throw new AppError(400, "Title must be at least 3 characters");
    }
  }

  if (!isPatch || content !== undefined) {
    if (!content || content.length < 5) {
      throw new AppError(400, "Content must be at least 5 characters");
    }
  }

  if (status !== undefined && !["draft", "active", "archived"].includes(status)) {
    throw new AppError(400, "Status must be draft, active, or archived");
  }

  return {
    ...(title !== undefined ? { title: title.slice(0, 120) } : {}),
    ...(content !== undefined ? { content: content.slice(0, 1000) } : {}),
    ...(status !== undefined ? { status } : {}),
  };
}

module.exports = {
  sanitizeText,
  requireEmail,
  requirePassword,
  requireName,
  requireRole,
  validateNoteInput,
};
