const http = require("node:http");
const path = require("node:path");

const { env } = require("./src/config");
const { requestHandler } = require("./src/server/request-handler");
const { ensureDatabase } = require("./src/store/database");

ensureDatabase();

function createServer() {
  return http.createServer(requestHandler);
}

function startServer(port = env.port) {
  const server = createServer();
  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
    console.log(`Frontend: http://localhost:${port}/`);
    console.log(`Health: http://localhost:${port}/api/v1/health`);
  });
  return server;
}

if (require.main === module) {
  const server = startServer();
  process.on("SIGINT", () => {
    server.close(() => process.exit(0));
  });
}

module.exports = { createServer, startServer };
