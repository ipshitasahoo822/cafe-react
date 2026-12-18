import { useState } from "react";
import { menuItems } from "../data/menu.js";
import { apiRequest } from "../api.js";

const initialForm = { name: "", phone: "", orderType: "pickup", note: "", website: "" };

function validate({ name, phone }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Please enter your name.";
  if (!/^[6-9]\d{9}$/.test(phone.trim())) errors.phone = "Enter a valid 10-digit mobile number.";
  return errors;
}

export default function CartDrawer({ open, cart, onClose, onSetQty, onClear }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const lines = cart
    .map(line => ({ ...line, item: menuItems.find(m => m.id === line.id) }))
    .filter(line => line.item);
  const total = lines.reduce((sum, line) => sum + line.item.price * line.qty, 0);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    setError("");
    if (Object.keys(found).length > 0 || lines.length === 0) return;

    setSending(true);
    const { ok, data } = await apiRequest("/api/orders", {
      method: "POST",
      body: {
        ...form,
        name: form.name.trim(),
        phone: form.phone.trim(),
        items: lines.map(({ id, qty }) => ({ id, qty })),
      },
    });
    setSending(false);

    if (ok) {
      setConfirmation(
        `Thank you, ${form.name.trim()}! Your order (₹${data.total ?? total}) is in. We'll call you on ${form.phone.trim()} shortly.`
      );
      onClear();
      setForm(initialForm);
    } else {
      if (data.errors) setErrors(data.errors);
      setError(data.error || data.errors?.items || "Please check the form and try again.");
    }
  };

  const close = () => {
    setConfirmation("");
    setError("");
    onClose();
  };

  if (!open) return null;

  return (
    <div className="drawer-overlay" onClick={close}>
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Your order"
        onClick={e => e.stopPropagation()}
      >
        <div className="drawer-head">
          <h3>Your order</h3>
          <button type="button" className="drawer-close" aria-label="Close" onClick={close}>
            ×
          </button>
        </div>

        {confirmation ? (
          <div className="drawer-body">
            <p className="form-msg" role="status">{confirmation}</p>
            <button type="button" className="btn" onClick={close}>Back to menu</button>
          </div>
        ) : lines.length === 0 ? (
          <div className="drawer-body">
            <p className="muted-text">Your order is empty. Add something tasty from the menu!</p>
            <button type="button" className="btn" onClick={close}>Browse menu</button>
          </div>
        ) : (
          <form className="drawer-body" onSubmit={handleSubmit} noValidate>
            <ul className="cart-lines">
              {lines.map(({ id, qty, item }) => (
                <li key={id}>
                  <span className="cart-name">{item.icon} {item.name}</span>
                  <span className="qty">
                    <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => onSetQty(id, qty - 1)}>−</button>
                    <span>{qty}</span>
                    <button type="button" aria-label={`Add one ${item.name}`} onClick={() => onSetQty(id, qty + 1)}>+</button>
                  </span>
                  <span className="cart-price">₹{item.price * qty}</span>
                </li>
              ))}
            </ul>
            <p className="cart-total"><span>Total</span><strong>₹{total}</strong></p>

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
              <input type="text" name="name" placeholder="Your name" value={form.name} onChange={handleChange} />
              <small className="error">{errors.name}</small>
            </label>
            <label>
              Phone
              <input type="tel" name="phone" placeholder="10-digit mobile number" value={form.phone} onChange={handleChange} />
              <small className="error">{errors.phone}</small>
            </label>
            <label>
              Order type
              <select name="orderType" value={form.orderType} onChange={handleChange}>
                <option value="pickup">Pickup</option>
                <option value="dine-in">Dine-in</option>
              </select>
            </label>
            <label>
              Note (optional)
              <input type="text" name="note" placeholder="Less sugar, extra hot..." maxLength={300} value={form.note} onChange={handleChange} />
            </label>

            <p className="muted-text small">You pay at the cafe. No online payment needed.</p>
            <button type="submit" className="btn" disabled={sending}>
              {sending ? "Placing order..." : `Place order · ₹${total}`}
            </button>
            {error && <p className="form-msg failed" role="alert">{error}</p>}
          </form>
        )}
      </aside>
    </div>
  );
}