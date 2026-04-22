const { AppError } = require("./errors");

function json(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function notFound(res) {
  json(res, 404, {
    success: false,
    error: {
      message: "Route not found",
    },
  });
}

async function readJsonBody(req) {
  let raw = "";

  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1_000_000) {
      throw new AppError(413, "Request body is too large");
    }
  }

  if (!raw) {
    return {};
  }

  try {
    return JSON.parse(raw);
  } catch {
    throw new AppError(400, "Invalid JSON body");
  }
}

function sendError(res, error) {
  if (error instanceof AppError) {
    return json(res, error.statusCode, {
      success: false,
      error: {
        message: error.message,
        details: error.details,
      },
    });
  }

  console.error(error);
  return json(res, 500, {
    success: false,
    error: {
      message: "Internal server error",
    },
  });
}

module.exports = { json, notFound, readJsonBody, sendError };
