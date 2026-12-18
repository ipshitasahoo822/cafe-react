import { isAuthorized } from "../_lib/auth.js";
import { selectRows } from "../_lib/supabase.js";
import { methodNotAllowed, send } from "../_lib/http.js";

export default async function handler(req, res) {
  if (methodNotAllowed(req, res, ["GET"])) return;

  try {
    if (!isAuthorized(req)) return send(res, 401, { error: "Please log in again." });

    const [reservations, orders] = await Promise.all([
      selectRows("reservations", "select=*&order=created_at.desc&limit=200"),
      selectRows("orders", "select=*&order=created_at.desc&limit=200"),
    ]);
    return send(res, 200, { reservations, orders });
  } catch (err) {
    console.error("Admin data error:", err);
    return send(res, 500, { error: "Could not load data." });
  }
}