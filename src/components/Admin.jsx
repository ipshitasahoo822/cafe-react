import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api.js";

const TOKEN_KEY = "bb_admin_token";
const RESERVATION_STATUSES = ["pending", "confirmed", "cancelled"];
const ORDER_STATUSES = ["new", "preparing", "ready", "completed", "cancelled"];

function loadToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

function saveToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage can be blocked; the session just won't survive a refresh.
  }
}

const formatTime = iso =>
  new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

function Login({ onLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { ok, data } = await apiRequest("/api/admin/login", { method: "POST", body: { password } });
    setBusy(false);
    if (ok) onLogin(data.token);
    else setError(data.error || "Could not log in.");
  };

  return (
    <main className="admin-login">
      <form onSubmit={submit}>
        <h2>Brew &amp; Bloom admin</h2>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
            autoFocus
          />
        </label>
        <button type="submit" className="btn" disabled={busy || !password}>
          {busy ? "Checking..." : "Log in"}
        </button>
        {error && <p className="form-msg failed" role="alert">{error}</p>}
      </form>
    </main>
  );
}

function StatusSelect({ value, options, onChange }) {
  return (
    <select className={`status status-${value}`} value={value} onChange={e => onChange(e.target.value)}>
      {options.map(o => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  );
}

export default function Admin() {
  const [token, setToken] = useState(loadToken);
  const [tab, setTab] = useState("reservations");
  const [data, setData] = useState({ reservations: [], orders: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Keep this private page out of search engines.
  useEffect(() => {
    document.title = "Admin · Brew & Bloom";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const logout = useCallback(() => {
    saveToken("");
    setToken("");
  }, []);

  // Apply the result of a data request to the page state.
  const applyResult = useCallback(
    ({ ok, status, data: body }) => {
      setLoading(false);
      if (status === 401) return logout();
      if (ok) {
        setError("");
        setData(body);
      } else {
        setError(body.error || "Could not load data.");
      }
    },
    [logout]
  );

  // Initial load once we have a token.
  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    apiRequest("/api/admin/data", { token }).then(result => {
      if (!cancelled) applyResult(result);
    });
    return () => {
      cancelled = true;
    };
  }, [token, applyResult]);

  // Manual refresh button.
  const refresh = async () => {
    setLoading(true);
    applyResult(await apiRequest("/api/admin/data", { token }));
  };

  const updateStatus = async (kind, id, status) => {
    const key = kind === "reservation" ? "reservations" : "orders";
    const { ok, status: code, data: body } = await apiRequest("/api/admin/status", {
      method: "PATCH",
      token,
      body: { kind, id, status },
    });
    if (code === 401) return logout();
    if (!ok) return setError(body.error || "Could not update status.");
    setData(prev => ({ ...prev, [key]: prev[key].map(row => (row.id === id ? { ...row, status } : row)) }));
  };

  if (!token) {
    return (
      <Login
        onLogin={t => {
          saveToken(t);
          setToken(t);
        }}
      />
    );
  }

  const newOrders = data.orders.filter(o => o.status === "new").length;
  const pending = data.reservations.filter(r => r.status === "pending").length;

  return (
    <main className="admin">
      <header className="admin-head">
        <h1>Bookings &amp; orders</h1>
        <div className="admin-actions">
          <button type="button" className="btn btn-small btn-outline" onClick={refresh} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </button>
          <button type="button" className="btn btn-small" onClick={logout}>Log out</button>
        </div>
      </header>

      <div className="tabs admin-tabs">
        <button className={`tab ${tab === "reservations" ? "active" : ""}`} onClick={() => setTab("reservations")}>
          Reservations{pending > 0 ? ` (${pending} pending)` : ""}
        </button>
        <button className={`tab ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>
          Orders{newOrders > 0 ? ` (${newOrders} new)` : ""}
        </button>
      </div>

      {error && <p className="form-msg failed" role="alert">{error}</p>}

      {tab === "reservations" ? (
        <div className="admin-list">
          {data.reservations.length === 0 && <p className="muted-text">No reservations yet.</p>}
          {data.reservations.map(r => (
            <article className="admin-card" key={r.id}>
              <div>
                <h3>{r.name}</h3>
                <p><a href={`tel:${r.phone}`}>{r.phone}</a></p>
                <p>For <strong>{r.date}</strong> · {r.guests} {r.guests === "1" ? "guest" : "guests"}</p>
                <small className="muted-text">Received {formatTime(r.created_at)}</small>
              </div>
              <StatusSelect value={r.status} options={RESERVATION_STATUSES} onChange={s => updateStatus("reservation", r.id, s)} />
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-list">
          {data.orders.length === 0 && <p className="muted-text">No orders yet.</p>}
          {data.orders.map(o => (
            <article className="admin-card" key={o.id}>
              <div>
                <h3>{o.name} · ₹{o.total}</h3>
                <p><a href={`tel:${o.phone}`}>{o.phone}</a> · {o.order_type}</p>
                <ul className="admin-items">
                  {o.items.map(i => (
                    <li key={i.id}>{i.qty} × {i.name}</li>
                  ))}
                </ul>
                {o.note && <p className="muted-text">Note: {o.note}</p>}
                <small className="muted-text">Received {formatTime(o.created_at)}</small>
              </div>
              <StatusSelect value={o.status} options={ORDER_STATUSES} onChange={s => updateStatus("order", o.id, s)} />
            </article>
          ))}
        </div>
      )}
    </main>
  );
}