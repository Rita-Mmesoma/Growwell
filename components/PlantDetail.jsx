"use client";
import { usePlantPhoto } from "@/hooks/usePlantPhoto";
import FactItem from "./FactItem";
import GrowthTimeline from "./GrowthTimeline";
import { useFacts } from "@/hooks/useFacts";

export default function PlantDetail({ plant: base, onBack, onAsk }) {
  const plant = useFacts(base);
  const photo = usePlantPhoto(plant.image, plant.botanical, plant.name);
  return (
    <article className="detail">
      <button className="ghost" onClick={onBack}>Back to plants</button>
      <div className="detail-top">
        <div className="detail-photo">
          {photo ? <img src={photo} alt={plant.name} /> : <span aria-hidden="true">🌱</span>}
        </div>
        <div>
          <h2>{plant.name}</h2>
          <div className="latin">{plant.botanical}{plant.type ? " · " + plant.type : ""}</div>
          <div className="facts">
            <FactItem icon="☀️" label="Sunlight" value={plant.sun} />
            <FactItem icon="💧" label="Water" value={plant.water} />
            <FactItem icon="🪱" label="Soil" value={plant.soil} />
            <FactItem icon="🌡️" label="Temperature" value={plant.temp} />
            <FactItem icon="⏱️" label="Time to harvest" value={plant.time} />
          </div>
          {plant.about && <p className="about">{plant.about}</p>}
        </div>
      </div>

      <GrowthTimeline name={plant.name} botanical={plant.botanical} />

      <h3>Grower’s tips</h3>
      {plant.tips?.length ? (
        <ul>{plant.tips.map((t) => <li key={t}>{t}</li>)}</ul>
      ) : (
        <p className="note">No tips in the database. Ask the assistant for a full guide.</p>
      )}
      <button onClick={onAsk}>Ask the assistant about {plant.name}</button>
    </article>
  );
}