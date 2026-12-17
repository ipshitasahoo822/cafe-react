import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Menu from "./components/Menu.jsx";
import Highlights from "./components/Highlights.jsx";
import Reviews from "./components/Reviews.jsx";
import Reservation from "./components/Reservation.jsx";
import Footer from "./components/Footer.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Menu />
        <Highlights />
        <Reviews />
        <Reservation />
      </main>
      <Footer />
    </>
  );
}