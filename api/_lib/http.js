// Small helpers shared by all API routes.

export function send(res, status, body) {
  res.status(status).setHeader("Cache-Control", "no-store").json(body);
}

// Returns true (and responds 405) if the request method is not allowed.
export function methodNotAllowed(req, res, allowed) {
  if (allowed.includes(req.method)) return false;
  res.setHeader("Allow", allowed.join(", "));
  send(res, 405, { error: "Method not allowed." });
  return true;
}

// Vercel parses JSON bodies for us, but be defensive about strings/undefined.
export function readBody(req) {
  const body = req.body;
  if (!body) return {};
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
}