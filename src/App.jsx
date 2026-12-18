import { useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Menu from "./components/Menu.jsx";
import Highlights from "./components/Highlights.jsx";
import Reviews from "./components/Reviews.jsx";
import Reservation from "./components/Reservation.jsx";
import Footer from "./components/Footer.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import Admin from "./components/Admin.jsx";

const MAX_QTY = 20;

function Storefront() {
  const [cart, setCart] = useState([]); // [{ id, qty }]
  const [cartOpen, setCartOpen] = useState(false);

  const addItem = id =>
    setCart(prev =>
      prev.some(line => line.id === id)
        ? prev.map(line => (line.id === id ? { ...line, qty: Math.min(MAX_QTY, line.qty + 1) } : line))
        : [...prev, { id, qty: 1 }]
    );

  const setQty = (id, qty) =>
    setCart(prev =>
      qty <= 0
        ? prev.filter(line => line.id !== id)
        : prev.map(line => (line.id === id ? { ...line, qty: Math.min(MAX_QTY, qty) } : line))
    );

  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);

  return (
    <>
      <Navbar cartCount={cartCount} onCartOpen={() => setCartOpen(true)} />
      <main>
        <Hero />
        <About />
        <Menu onAdd={addItem} />
        <Highlights />
        <Reviews />
        <Reservation />
      </main>
      <Footer />
      <CartDrawer
        open={cartOpen}
        cart={cart}
        onClose={() => setCartOpen(false)}
        onSetQty={setQty}
        onClear={() => setCart([])}
      />
    </>
  );
}

export default function App() {
  // No router needed: /admin shows the owner dashboard, everything else is the website.
  const isAdmin = window.location.pathname.replace(/\/+$/, "") === "/admin";
  return isAdmin ? <Admin /> : <Storefront />;
}