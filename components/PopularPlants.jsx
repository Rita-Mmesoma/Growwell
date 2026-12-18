const POPULAR = ["Tomato", "Cassava", "Maize", "Okra", "Pepper", "Banana", "Yam", "Plantain"];

export default function PopularPlants({ onPick }) {
  return (
    <div className="popular" role="group" aria-label="Popular plants">
      {POPULAR.map((p) => (
        <button key={p} onClick={() => onPick(p)}>{p}</button>
      ))}
    </div>
  );
}