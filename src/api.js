// Thin wrapper around fetch for our own /api routes.
// Returns { ok, status, data }. Never throws on HTTP errors; network failures become a friendly error.

export async function apiRequest(path, { method = "GET", body, token } = {}) {
  try {
    const res = await fetch(path, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    let data = {};
    try {
      data = await res.json();
    } catch {
      // Empty or non-JSON response; keep data as {}.
    }
    return { ok: res.ok, status: res.status, data };
  } catch {
    return {
      ok: false,
      status: 0,
      data: { error: "Network problem. Please check your connection and try again." },
    };
  }
}

// Today's date as YYYY-MM-DD in the visitor's own timezone (not UTC).
export function localToday() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}