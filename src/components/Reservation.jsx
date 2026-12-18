import { useState } from "react";
import { apiRequest, localToday } from "../api.js";

const initialForm = { name: "", phone: "", date: "", guests: "2", website: "" };

// Quick checks so people get instant feedback. The server validates everything again.
function validate({ name, phone, date }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Please enter your name.";
  if (!/^[6-9]\d{9}$/.test(phone.trim())) errors.phone = "Enter a valid 10-digit mobile number.";
  if (!date) errors.date = "Please choose a date.";
  return errors;
}

export default function Reservation() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [sending, setSending] = useState(false);

  // Don't allow past dates (uses the visitor's local date, not UTC)
  const today = localToday();

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    setMessage("");
    setFailed(false);
    if (Object.keys(found).length > 0) return;

    setSending(true);
    const { ok, data } = await apiRequest("/api/reservations", {
      method: "POST",
      body: { ...form, name: form.name.trim(), phone: form.phone.trim() },
    });
    setSending(false);

    if (ok) {
      setMessage(
        `Thank you, ${form.name.trim()}! We've received your request for ${form.date}. We'll call you to confirm.`
      );
      setForm(initialForm);
    } else {
      if (data.errors) setErrors(data.errors);
      setFailed(true);
      setMessage(data.error || "Please fix the highlighted fields and try again.");
    }
  };

  return (
    <section className="section contact" id="contact">
      <div className="container contact-grid">
        <div>
          <p className="eyebrow">Reservations</p>
          <h2>Book your table</h2>
          <p>
            Planning a date, a meeting or a birthday? Reserve a spot and we'll have it ready for you.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Honeypot: hidden from people, bots tend to fill it in */}
          <input
            className="hp"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={form.website}
            onChange={handleChange}
          />

          <label>
            Name
            <input
              type="text"
              name="name"
              placeholder="Your name"
              value={form.name}
              onChange={handleChange}
            />
            <small className="error">{errors.name}</small>
          </label>

          <label>
            Phone
            <input
              type="tel"
              name="phone"
              placeholder="10-digit mobile number"
              value={form.phone}
              onChange={handleChange}
            />
            <small className="error">{errors.phone}</small>
          </label>

          <div className="row">
            <label>
              Date
              <input
                type="date"
                name="date"
                min={today}
                value={form.date}
                onChange={handleChange}
              />
              <small className="error">{errors.date}</small>
            </label>

            <label>
              Guests
              <select name="guests" value={form.guests} onChange={handleChange}>
                {["1", "2", "3", "4", "5", "6+"].map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>

          <button type="submit" className="btn" disabled={sending}>
            {sending ? "Sending..." : "Reserve Now"}
          </button>
          <p className={`form-msg ${failed ? "failed" : ""}`} role="status">{message}</p>
        </form>
      </div>
    </section>
  );
}