const fs = require("node:fs");
const path = require("node:path");

const { json, notFound, readJsonBody, sendError } = require("../lib/http");
const {
  registerUser,
  loginUser,
  listUsers,
} = require("../modules/auth/service");
const {
  listNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
} = require("../modules/notes/service");
const { requireAuth, requireRole } = require("./auth");

const publicDir = path.join(__dirname, "..", "..", "public");
const docsDir = path.join(__dirname, "..", "..", "docs");

const staticTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".png": "image/png",
  ".yaml": "text/yaml; charset=utf-8",
};

function serveFile(res, filePath) {
  if (!fs.existsSync(filePath)) {
    return false;
  }

  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": staticTypes[ext] || "text/plain" });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

async function handleApi(req, res, url) {
  if (req.method === "GET" && url.pathname === "/api/v1/health") {
    return json(res, 200, {
      success: true,
      data: {
        status: "ok",
        version: "v1",
        timestamp: new Date().toISOString(),
      },
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/register") {
    const body = await readJsonBody(req);
    const data = registerUser(body);
    return json(res, 201, { success: true, data });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/login") {
    const body = await readJsonBody(req);
    const data = loginUser(body);
    return json(res, 200, { success: true, data });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/auth/me") {
    const user = requireAuth(req);
    return json(res, 200, { success: true, data: user });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/admin/users") {
    const user = requireAuth(req);
    requireRole(user, ["admin"]);
    return json(res, 200, { success: true, data: listUsers() });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/notes") {
    const user = requireAuth(req);
    return json(res, 200, { success: true, data: listNotes(user) });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/notes") {
    const user = requireAuth(req);
    const body = await readJsonBody(req);
    return json(res, 201, { success: true, data: createNote(user, body) });
  }

  const noteMatch = url.pathname.match(/^\/api\/v1\/notes\/([^/]+)$/);
  if (noteMatch) {
    const noteId = noteMatch[1];
    const user = requireAuth(req);

    if (req.method === "GET") {
      return json(res, 200, { success: true, data: getNoteById(user, noteId) });
    }

    if (req.method === "PATCH") {
      const body = await readJsonBody(req);
      return json(res, 200, {
        success: true,
        data: updateNote(user, noteId, body),
      });
    }

    if (req.method === "DELETE") {
      return json(res, 200, {
        success: true,
        data: deleteNote(user, noteId),
      });
    }
  }

  notFound(res);
}

async function requestHandler(req, res) {
  try {
    const url = new URL(req.url, "http://localhost");

    if (url.pathname.startsWith("/api/")) {
      return await handleApi(req, res, url);
    }

    if (url.pathname === "/api-docs") {
      return serveFile(res, path.join(docsDir, "openapi.yaml"));
    }

    if (url.pathname === "/design-preview.png") {
      return serveFile(
        res,
        path.join(process.cwd(), "design_preview.png")
      );
    }

    if (url.pathname === "/" || url.pathname === "/index.html") {
      return serveFile(res, path.join(publicDir, "index.html"));
    }

    const candidate = path.join(publicDir, url.pathname);
    if (!candidate.startsWith(publicDir)) {
      return notFound(res);
    }

    if (serveFile(res, candidate)) {
      return;
    }

    notFound(res);
  } catch (error) {
    sendError(res, error);
  }
}

module.exports = { requestHandler };
