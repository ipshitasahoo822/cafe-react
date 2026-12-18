// Owner notifications via Resend (https://resend.com). Optional: if RESEND_API_KEY
// or NOTIFY_EMAIL is not set, emails are skipped and bookings are still saved.

const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

export async function notifyOwner(subject, rows) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !to) return { skipped: true };

  const html = `
    <h2>${escapeHtml(subject)}</h2>
    <table cellpadding="6" style="border-collapse:collapse">
      ${rows
        .map(([label, value]) => `<tr><td><strong>${escapeHtml(label)}</strong></td><td>${escapeHtml(value)}</td></tr>`)
        .join("")}
    </table>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.FROM_EMAIL || "Brew & Bloom <onboarding@resend.dev>",
        to: [to],
        subject,
        html,
      }),
    });
    if (!res.ok) console.error("Email failed:", res.status, await res.text());
    return { sent: res.ok };
  } catch (err) {
    // Never fail a booking just because the email service is down.
    console.error("Email error:", err);
    return { sent: false };
  }
}