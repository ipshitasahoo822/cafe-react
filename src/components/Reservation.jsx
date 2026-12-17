import { useState } from "react";

const initialForm = { name: "", phone: "", date: "", guests: "2" };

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

  // Don't allow past dates
  const today = new Date().toISOString().split("T")[0];

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = e => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);

    if (Object.keys(found).length === 0) {
      setMessage(
        `Thank you, ${form.name.trim()}! Your table is reserved for ${form.date}. We'll call you to confirm.`
      );
      setForm(initialForm);
    } else {
      setMessage("");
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

          <button type="submit" className="btn">Reserve Now</button>
          <p className="form-msg" role="status">{message}</p>
        </form>
      </div>
    </section>
  );
}