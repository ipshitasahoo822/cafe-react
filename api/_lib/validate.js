// Server-side validation. Never trust the browser: prices and totals are
// recalculated here from the menu data, not taken from the request.
import { menuItems } from "../../src/data/menu.js";

const GUEST_OPTIONS = ["1", "2", "3", "4", "5", "6+"];
const ORDER_TYPES = ["pickup", "dine-in"];
const MAX_LINES = 30;
const MAX_QTY = 20;

// Today's date in India (YYYY-MM-DD), regardless of the server's timezone.
function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

function cleanText(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

const nameOk = name => name.length >= 2;
const phoneOk = phone => /^[6-9]\d{9}$/.test(phone);

export function validateReservation(body) {
  const data = {
    name: cleanText(body.name, 80),
    phone: cleanText(body.phone, 10),
    date: cleanText(body.date, 10),
    guests: cleanText(body.guests, 2),
  };
  const errors = {};

  if (!nameOk(data.name)) errors.name = "Please enter your name.";
  if (!phoneOk(data.phone)) errors.phone = "Enter a valid 10-digit mobile number.";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(Date.parse(data.date))) {
    errors.date = "Please choose a date.";
  } else if (data.date < todayInIndia()) {
    errors.date = "Please choose today or a future date.";
  }

  if (!GUEST_OPTIONS.includes(data.guests)) errors.guests = "Choose a valid guest count.";

  return { data, errors };
}

export function validateOrder(body) {
  const data = {
    name: cleanText(body.name, 80),
    phone: cleanText(body.phone, 10),
    orderType: cleanText(body.orderType, 10),
    note: cleanText(body.note, 300),
    items: [],
    total: 0,
  };
  const errors = {};

  if (!nameOk(data.name)) errors.name = "Please enter your name.";
  if (!phoneOk(data.phone)) errors.phone = "Enter a valid 10-digit mobile number.";
  if (!ORDER_TYPES.includes(data.orderType)) errors.orderType = "Choose pickup or dine-in.";

  const lines = Array.isArray(body.items) ? body.items.slice(0, MAX_LINES) : [];
  const byId = new Map(menuItems.map(item => [item.id, item]));
  const merged = new Map();

  for (const line of lines) {
    const item = byId.get(Number(line?.id));
    const qty = Number(line?.qty);
    if (!item || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      errors.items = "Your cart has an invalid item. Please refresh and try again.";
      break;
    }
    merged.set(item.id, Math.min(MAX_QTY, (merged.get(item.id) || 0) + qty));
  }

  if (!errors.items && merged.size === 0) errors.items = "Your cart is empty.";

  if (!errors.items) {
    for (const [id, qty] of merged) {
      const item = byId.get(id);
      data.items.push({ id, name: item.name, price: item.price, qty });
      data.total += item.price * qty;
    }
  }

  return { data, errors };
}