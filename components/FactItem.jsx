export default function FactItem({ icon, label, value }) {
  return (
    <div className="fact">
      <span className="fact-icon" aria-hidden="true">{icon}</span>
      <div>
        <b>{label}</b>
        {value || "Not listed"}
      </div>
    </div>
  );
}