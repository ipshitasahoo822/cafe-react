export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <p className="eyebrow">Specialty coffee &amp; fresh bakes</p>
        <h1>
          Where every cup
          <br />
          feels like home
        </h1>
        <p className="hero-sub">Slow mornings, great coffee and a corner just for you.</p>
        <div className="hero-actions">
          <a href="#menu" className="btn">View Menu</a>
          <a href="#contact" className="btn btn-outline">Book a Table</a>
        </div>
      </div>
    </section>
  );
}