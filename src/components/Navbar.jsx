import { useState, useEffect } from "react";

export default function Navbar({ cartCount, onCartOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setOpen(false);

  return (
    <header className={`navbar ${scrolled || open ? "scrolled" : ""}`}>
      <a href="#home" className="logo">
        Brew <span>&amp;</span> Bloom
      </a>
      <nav className={`nav-links ${open ? "open" : ""}`}>
        <a href="#home" onClick={closeMenu}>Home</a>
        <a href="#about" onClick={closeMenu}>About</a>
        <a href="#menu" onClick={closeMenu}>Menu</a>
        <a href="#reviews" onClick={closeMenu}>Reviews</a>
        <a href="#contact" className="btn btn-small" onClick={closeMenu}>Reserve</a>
      </nav>
      <div className="nav-tools">
        <button
          type="button"
          className="cart-btn"
          aria-label={`Open your order, ${cartCount} items`}
          onClick={onCartOpen}
        >
          <span aria-hidden="true">🛍️</span>
          {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
        </button>
        <button
          className="menu-toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
        >
          &#9776;
        </button>
      </div>
    </header>
  );
}