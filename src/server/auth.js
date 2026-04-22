const { verifyToken } = require("../lib/security");
const { AppError } = require("../lib/errors");
const { findUserById } = require("../modules/auth/service");

function getBearerToken(req) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new AppError(401, "Bearer token is required");
  }
  return token;
}

function requireAuth(req) {
  const payload = verifyToken(getBearerToken(req));
  return findUserById(payload.sub);
}

function requireRole(user, allowedRoles) {
  if (!allowedRoles.includes(user.role)) {
    throw new AppError(403, "You do not have access to this resource");
  }
}

module.exports = { requireAuth, requireRole };
