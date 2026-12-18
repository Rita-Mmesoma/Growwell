"use client";
import { useEffect, useState } from "react";

const FIELDS = ["sun", "water", "soil", "temp", "time"];

// Fills any missing facts with AI-written ones and flags the plant as aiFilled
export function useFacts(plant) {
  const [facts, setFacts] = useState(null);

  useEffect(() => {
    setFacts(null);
    if (FIELDS.every((f) => plant[f])) return;
    let alive = true;
    fetch(`/api/facts?name=${encodeURIComponent(plant.name)}&botanical=${encodeURIComponent(plant.botanical || "")}`)
      .then((r) => r.json())
      .then((d) => alive && !d.error && setFacts(d))
      .catch(() => {});
    return () => { alive = false; };
  }, [plant]);

  if (!facts) return plant;
  const merged = { ...plant, aiFilled: false };
  FIELDS.forEach((f) => {
    if (!plant[f] && facts[f]) { merged[f] = facts[f]; merged.aiFilled = true; }
  });
  if (!plant.tips?.length && facts.tips?.length) { merged.tips = facts.tips; merged.aiFilled = true; }
  return merged;
}