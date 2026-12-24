import { Link } from "react-router";

// Feature: Offline student orders · Owner: 2411147
function SpecialInstructions({ itemId, vendorId, note, onUpdateNote, user }) {
  if (!user) {
    return (
      <p className="cart-note muted">
        <Link to="/login">Log in to add notes</Link>
      </p>
    );
  }

  const inputId = `note-${vendorId}-${itemId}`;

  return (
    <div className="cart-note">
      <label htmlFor={inputId}>Special instructions</label>
      <textarea
        id={inputId}
        rows="2"
        placeholder="For example: no mayonnaise, extra spicy"
        value={note}
        onChange={(event) => onUpdateNote(itemId, vendorId, event.target.value)}
      />
    </div>
  );
}

export default SpecialInstructions;
