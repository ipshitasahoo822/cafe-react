import { insertRow } from "./_lib/supabase.js";
import { validateReservation } from "./_lib/validate.js";
import { notifyOwner } from "./_lib/email.js";
import { methodNotAllowed, readBody, send } from "./_lib/http.js";

export default async function handler(req, res) {
  if (methodNotAllowed(req, res, ["POST"])) return;

  const body = readBody(req);

  // Honeypot: real users never fill this hidden field, bots usually do.
  if (body.website) return send(res, 200, { ok: true });

  const { data, errors } = validateReservation(body);
  if (Object.keys(errors).length > 0) return send(res, 400, { errors });

  try {
    const saved = await insertRow("reservations", data);
    await notifyOwner("New table reservation", [
      ["Name", data.name],
      ["Phone", data.phone],
      ["Date", data.date],
      ["Guests", data.guests],
    ]);
    return send(res, 201, { ok: true, id: saved.id });
  } catch (err) {
    console.error("Reservation error:", err);
    return send(res, 500, { error: "We couldn't save your booking. Please try again or call us." });
  }
}