const path = require("node:path");

const env = {
  port: Number(process.env.PORT || 3000),
  jwtSecret: process.env.JWT_SECRET || "local-dev-secret-change-me",
  dataFile:
    process.env.DATA_FILE ||
    path.join(__dirname, "..", "data", "database.json"),
};

module.exports = { env };
