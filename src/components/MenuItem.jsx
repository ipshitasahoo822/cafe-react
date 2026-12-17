export default function MenuItem({ item }) {
  return (
    <article className="menu-item">
      <div className="menu-icon">{item.icon}</div>
      <h3>{item.name}</h3>
      <p>{item.desc}</p>
      <span className="price">₹{item.price}</span>
    </article>
  );
}