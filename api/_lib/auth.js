// Stateless admin auth: the owner logs in with ADMIN_PASSWORD and gets a signed,
// expiring token (HMAC-SHA256). No sessions or extra database tables needed.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const TOKEN_LIFETIME_MS = 12 * 60 * 60 * 1000; // 12 hours

function secret() {
  const s = process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD;
  if (!s) throw new Error("Missing ADMIN_PASSWORD environment variable.");
  return s;
}

function sign(payload) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

function safeEqual(a, b) {
  const ha = createHash("sha256").update(String(a)).digest();
  const hb = createHash("sha256").update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassword(input) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("Missing ADMIN_PASSWORD environment variable.");
  return safeEqual(input ?? "", expected);
}

export function createToken() {
  const expires = String(Date.now() + TOKEN_LIFETIME_MS);
  return `${expires}.${sign(expires)}`;
}

export function isAuthorized(req) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const [expires, signature] = token.split(".");
  if (!expires || !signature) return false;
  if (!safeEqual(signature, sign(expires))) return false;
  return Number(expires) > Date.now();
}