"use client";
import { usePlantPhoto } from "@/hooks/usePlantPhoto";

export default function PlantCard({ plant, onOpen }) {
  const photo = usePlantPhoto(plant.image, plant.botanical, plant.name);
  return (
    <button className="card" onClick={() => onOpen(plant.id)}>
      <div className="card-photo">
        {photo ? <img src={photo} alt={plant.name} loading="lazy" /> : <span aria-hidden="true">🌱</span>}
      </div>
      <div className="card-body">
        <h3>{plant.name}</h3>
        <div className="latin">{plant.botanical}</div>
      </div>
    </button>
  );
}