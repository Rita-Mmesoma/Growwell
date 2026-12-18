const BASE = "https://perenual.com/api/v2";
const cache = { next: { revalidate: 86400 } }; // cache a day to save free-tier requests

// Free-tier locked fields come back as "upgrade" text or images, so treat them as empty
const clean = (v) => (typeof v === "string" && /upgrade/i.test(v) ? null : v);
const join = (v) => (Array.isArray(v) ? v.map(clean).filter(Boolean).join(", ") : clean(v)) || null;
const image = (d) => {
  const u = d?.default_image?.regular_url || d?.default_image?.medium_url || d?.default_image?.thumbnail;
  return u && !/upgrade/i.test(u) ? u : null;
};
const cap = (s) => (s ? s.replace(/\b\w/g, (c) => c.toUpperCase()) : s);

export async function perenualSearch(q) {
  const key = process.env.PERENUAL_API_KEY;
  if (!key) return [];
  try {
    const r = await fetch(`${BASE}/species-list?key=${key}&q=${encodeURIComponent(q || "")}`, cache);
    if (!r.ok) return [];
    const d = await r.json();
    return (d.data || []).map((p) => ({
      id: "perenual:" + p.id,
      name: cap(p.common_name) || [].concat(p.scientific_name)[0],
      botanical: [].concat(p.scientific_name || [])[0] || "",
      image: image(p),
    }));
  } catch {
    return [];
  }
}

export async function perenualDetail(id) {
  const key = process.env.PERENUAL_API_KEY;
  const r = await fetch(`${BASE}/species/details/${id}?key=${key}`, cache);
  if (!r.ok) throw new Error("Perenual said " + r.status);
  const d = await r.json();
  const bench = d.watering_general_benchmark;
  const watering = [clean(d.watering), bench?.value && `every ${String(bench.value).replace(/"/g, "")} ${bench.unit || ""}`]
    .filter(Boolean).join(", ");
  return {
    source: "perenual",
    name: cap(d.common_name) || [].concat(d.scientific_name || [])[0],
    botanical: [].concat(d.scientific_name || [])[0] || "",
    type: [clean(d.cycle), d.edible_fruit && "Edible fruit", d.edible_leaf && "Edible leaf"].filter(Boolean).join(", "),
    image: image(d),
    about: clean(d.description) || null,
    sun: join(d.sunlight),
    water: watering || null,
    soil: join(d.soil),
    temp: d.hardiness?.min ? `Hardiness zones ${d.hardiness.min}–${d.hardiness.max}` : null,
    time: clean(d.harvest_season) ? `Harvest: ${d.harvest_season}` : null,
    tips: [join(d.propagation) && `Propagation: ${join(d.propagation)}`, join(d.pruning_month) && `Prune in: ${join(d.pruning_month)}`, d.growth_rate && `Growth rate: ${d.growth_rate}`]
      .filter(Boolean),
  };
}