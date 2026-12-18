const BASE = "https://trefle.io/api/v1";
const lightText = (n) => (n == null ? null : n <= 3 ? "Shade" : n <= 6 ? "Partial sun" : "Full sun");
const range = (a, b, u) => (a == null && b == null ? null : `${a ?? "?"}–${b ?? "?"}${u}`);

export async function trefleSearch(q) {
  const token = process.env.TREFLE_TOKEN;
  if (!token) return [];
  try {
    const r = await fetch(`${BASE}/plants/search?token=${token}&q=${encodeURIComponent(q || "")}`);
    if (!r.ok) return [];
    return ((await r.json()).data || []).map((p) => ({
      id: "trefle:" + p.slug,
      name: p.common_name || p.scientific_name,
      botanical: p.scientific_name,
      image: p.image_url,
    }));
  } catch {
    return [];
  }
}

export async function trefleDetail(slug) {
  const r = await fetch(`${BASE}/species/${encodeURIComponent(slug)}?token=${process.env.TREFLE_TOKEN}`);
  if (!r.ok) throw new Error("Trefle said " + r.status);
  const d = (await r.json()).data;
  const g = d.growth || {};
  return {
    source: "trefle",
    name: d.common_name || d.scientific_name,
    botanical: d.scientific_name,
    type: [d.vegetable && "Vegetable", d.edible && "Edible"].filter(Boolean).join(", ") || d.family || "",
    image: d.image_url,
    sun: lightText(g.light),
    water: range(g.minimum_precipitation?.mm, g.maximum_precipitation?.mm, " mm rain/yr"),
    soil: range(g.ph_minimum, g.ph_maximum, " pH"),
    temp: g.minimum_temperature?.deg_c != null ? `Not below ${g.minimum_temperature.deg_c}°C` : null,
    time: g.days_to_harvest ? `${g.days_to_harvest} days` : null,
    tips: [g.sowing && `Sowing: ${g.sowing}`, g.growth_months?.length && `Grows in: ${g.growth_months.join(", ")}`].filter(Boolean),
  };
}