export default function MenuItem({ item, onAdd }) {
  return (
    <article className="menu-item">
      <div className="menu-icon">{item.icon}</div>
      <h3>{item.name}</h3>
      <p>{item.desc}</p>
      <div className="menu-item-foot">
        <span className="price">₹{item.price}</span>
        <button
          type="button"
          className="btn btn-small add-btn"
          onClick={() => onAdd(item.id)}
          aria-label={`Add ${item.name} to your order`}
        >
          + Add
        </button>
      </div>
    </article>
  );
}