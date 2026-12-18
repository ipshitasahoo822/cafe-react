import { isAuthorized } from "../_lib/auth.js";
import { updateRow } from "../_lib/supabase.js";
import { methodNotAllowed, readBody, send } from "../_lib/http.js";

const TABLES = {
  reservation: { table: "reservations", statuses: ["pending", "confirmed", "cancelled"] },
  order: { table: "orders", statuses: ["new", "preparing", "ready", "completed", "cancelled"] },
};

export default async function handler(req, res) {
  if (methodNotAllowed(req, res, ["PATCH"])) return;

  try {
    if (!isAuthorized(req)) return send(res, 401, { error: "Please log in again." });

    const { kind, id, status } = readBody(req);
    const target = TABLES[kind];
    if (!target || !id || !target.statuses.includes(status)) {
      return send(res, 400, { error: "Invalid request." });
    }

    const updated = await updateRow(target.table, id, { status });
    if (!updated) return send(res, 404, { error: "Not found." });
    return send(res, 200, { ok: true, row: updated });
  } catch (err) {
    console.error("Admin status error:", err);
    return send(res, 500, { error: "Could not update status." });
  }
}