const stats = [
  { value: "12+", label: "Coffee blends" },
  { value: "100%", label: "Fresh daily" },
  { value: "5k+", label: "Happy guests" },
];

export default function About() {
  return (
    <section className="section about" id="about">
      <div className="container about-grid">
        <div className="about-art" aria-hidden="true">&#9749;</div>
        <div>
          <p className="eyebrow">Our story</p>
          <h2>Brewed with care, served with a smile</h2>
          <p>
            Brew &amp; Bloom started with a simple idea: a neighbourhood cafe where good coffee
            meets good company. We roast our beans in small batches, bake fresh every morning and
            source ingredients from local farms.
          </p>
          <ul className="stats">
            {stats.map(s => (
              <li key={s.label}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}