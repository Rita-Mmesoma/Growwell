async function getJSON(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data;
}

export const searchPlants = (q) => getJSON("/api/plants?q=" + encodeURIComponent(q)).then((d) => d.results);
export const getPlant = (id) => getJSON("/api/plants?id=" + encodeURIComponent(id));
export const getPhoto = (name) =>
  getJSON("/api/photo?name=" + encodeURIComponent(name)).then((d) => d.url).catch(() => null);
export const getGrowth = (name, botanical) =>
  getJSON(`/api/growth?name=${encodeURIComponent(name)}&botanical=${encodeURIComponent(botanical || "")}`).then((d) => d.stages);
export const sendChat = (messages, attachments) =>
  getJSON("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, attachments }),
  });