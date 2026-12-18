export async function GET(req) {
  const name = new URL(req.url).searchParams.get("name");
  if (!name) return Response.json({ url: null });
  try {
    const title = encodeURIComponent(name.trim().replace(/ /g, "_"));
    const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`, { next: { revalidate: 86400 } });
    if (!r.ok) return Response.json({ url: null });
    const d = await r.json();
    return Response.json({ url: d.thumbnail?.source || null });
  } catch {
    return Response.json({ url: null });
  }
}