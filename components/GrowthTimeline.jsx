"use client";
import { useEffect, useState } from "react";
import { getGrowth } from "@/lib/api";

// An <img> with a data URI cannot run scripts, so the AI-drawn SVGs stay safe.
const toSrc = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

export default function GrowthTimeline({ name, botanical }) {
  const [stages, setStages] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setStages(null);
    setError("");
    getGrowth(name, botanical)
      .then((s) => alive && setStages(s))
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [name, botanical, attempt]);

  return (
    <section className="timeline">
      <h3>How it grows</h3>
      {!stages && !error && <p className="note">Drawing the growth stages… this takes about 20 seconds the first time.</p>}
      {error && (
        <p className="note">{error} <button className="ghost small" onClick={() => setAttempt(attempt + 1)}>Try again</button></p>
      )}
      {stages && (
        <>
          <div className="stages">
            {stages.map((s, i) => (
              <figure key={i} className="stage">
                <img src={toSrc(s.svg)} alt={s.stage} />
                <figcaption>
                  <strong>{s.stage}</strong>
                  <span className="days">{s.days}</span>
                  {s.caption}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="note">Illustrations are AI-drawn guides, not exact botanical drawings.</p>
        </>
      )}
    </section>
  );
}