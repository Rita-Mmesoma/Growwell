import PlantCard from "./PlantCard";

export default function PlantGrid({ plants, onOpen }) {
  return (
    <div className="grid">
      {plants.map((p) => <PlantCard key={p.id} plant={p} onOpen={onOpen} />)}
    </div>
  );
}