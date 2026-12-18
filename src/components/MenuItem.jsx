import { useState } from "react";
import MenuItem from "./MenuItem.jsx";
import { categories, menuItems } from "../data/menu.js";

export default function Menu({ onAdd }) {
  const [active, setActive] = useState("all");

  const visible =
    active === "all" ? menuItems : menuItems.filter(item => item.category === active);

  return (
    <section className="section menu" id="menu">
      <div className="container">
        <p className="eyebrow center">Our menu</p>
        <h2 className="center">Something for every craving</h2>

        <div className="tabs">
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`tab ${active === cat.id ? "active" : ""}`}
              onClick={() => setActive(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* key on the grid re-triggers the fade-in animation when the filter changes */}
        <div className="menu-grid" key={active}>
          {visible.map(item => (
            <MenuItem key={item.id} item={item} onAdd={onAdd} />
          ))}
        </div>
      </div>
    </section>
  );
}