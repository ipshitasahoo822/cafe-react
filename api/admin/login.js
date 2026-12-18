import { checkPassword, createToken } from "../_lib/auth.js";
import { methodNotAllowed, readBody, send } from "../_lib/http.js";

export default async function handler(req, res) {
  if (methodNotAllowed(req, res, ["POST"])) return;

  try {
    const { password } = readBody(req);
    if (!checkPassword(password)) return send(res, 401, { error: "Wrong password." });
    return send(res, 200, { token: createToken() });
  } catch (err) {
    console.error("Login error:", err);
    return send(res, 500, { error: "Admin login is not configured." });
  }
}