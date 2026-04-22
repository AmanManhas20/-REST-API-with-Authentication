const test = require("node:test");
const assert = require("node:assert/strict");

const {
  hashPassword,
  verifyPassword,
  createToken,
  verifyToken,
} = require("../src/lib/security");

test("password hashing verifies the correct password", () => {
  const hash = hashPassword("securepass123");
  assert.equal(verifyPassword("securepass123", hash), true);
  assert.equal(verifyPassword("wrongpass123", hash), false);
});

test("token round trip returns the original payload", () => {
  const token = createToken({ sub: "usr_123", role: "admin" }, 300);
  const payload = verifyToken(token);
  assert.equal(payload.sub, "usr_123");
  assert.equal(payload.role, "admin");
});
