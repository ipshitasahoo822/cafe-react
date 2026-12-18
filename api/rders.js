import { insertRow } from "./_lib/supabase.js";
import { validateOrder } from "./_lib/validate.js";
import { notifyOwner } from "./_lib/email.js";
import { methodNotAllowed, readBody, send } from "./_lib/http.js";

export default async function handler(req, res) {
  if (methodNotAllowed(req, res, ["POST"])) return;

  const body = readBody(req);
  if (body.website) return send(res, 200, { ok: true });

  const { data, errors } = validateOrder(body);
  if (Object.keys(errors).length > 0) return send(res, 400, { errors });

  try {
    const saved = await insertRow("orders", {
      name: data.name,
      phone: data.phone,
      order_type: data.orderType,
      note: data.note,
      items: data.items,
      total: data.total,
    });
    await notifyOwner("New order", [
      ["Name", data.name],
      ["Phone", data.phone],
      ["Type", data.orderType],
      ["Items", data.items.map(i => `${i.qty} x ${i.name}`).join(", ")],
      ["Total", `Rs. ${data.total}`],
      ["Note", data.note || "-"],
    ]);
    return send(res, 201, { ok: true, id: saved.id, total: data.total });
  } catch (err) {
    console.error("Order error:", err);
    return send(res, 500, { error: "We couldn't place your order. Please try again or call us." });
  }
}