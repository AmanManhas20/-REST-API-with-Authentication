const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const { env } = require("../config");

function ensureDatabase() {
  const dir = path.dirname(env.dataFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(env.dataFile)) {
    const now = new Date().toISOString();
    const initial = {
      users: [],
      notes: [],
      meta: {
        createdAt: now,
        updatedAt: now,
      },
    };
    fs.writeFileSync(env.dataFile, JSON.stringify(initial, null, 2));
  }
}

function readDatabase() {
  ensureDatabase();
  return JSON.parse(fs.readFileSync(env.dataFile, "utf8"));
}

function writeDatabase(data) {
  const next = {
    ...data,
    meta: {
      ...(data.meta || {}),
      updatedAt: new Date().toISOString(),
    },
  };
  fs.writeFileSync(env.dataFile, JSON.stringify(next, null, 2));
}

function createId(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

module.exports = { ensureDatabase, readDatabase, writeDatabase, createId };
