// Only for the trial copy: stands in for the server and keeps everything in this browser.
{
  const crop = (box, w, h) => {
    const defs = document.querySelector(".scene defs").outerHTML, scene = document.getElementById("scene").outerHTML;
    return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}" preserveAspectRatio="xMidYMid slice">${defs}${scene}</svg>`);
  };
  let store = {
    contact: {},
    photos: { a: crop("545 175 500 350", 1000, 700), b: crop("545 430 440 290", 1000, 700), c: crop("40 385 455 260", 1000, 700), d: crop("562 440 416 180", 1000, 700), e: crop("1035 440 400 260", 1000, 700) },
    works: [
      { id: "1", title: "Sample: four-floor building", type: "Building construction", place: "Your site location", year: "2026", note: "This is a sample. Delete it and add your own work.", photos: ["a", "b"] },
      { id: "2", title: "Sample: old house removed", type: "Dismantling", place: "Your site location", year: "2026", photos: ["c"] },
      { id: "3", title: "Sample: home interiors", type: "Interior design", place: "Your site location", year: "2025", photos: ["d"] }
    ]
  };
  const db = new Promise(ok => { try { const r = indexedDB.open("mbsc-preview", 1); r.onupgradeneeded = () => r.result.createObjectStore("s"); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
  const ready = db.then(d => d && new Promise(ok => { const r = d.transaction("s").objectStore("s").get("site"); r.onsuccess = () => { if (r.result) store = r.result; ok(); }; r.onerror = ok; }));
  const save = async () => { const d = await db; if (d) d.transaction("s", "readwrite").objectStore("s").put(store, "site"); };
  window.previewPhoto = id => store.photos[id];
  window.previewApi = async (method, path, body) => {
    await ready;
    const [what, id] = path.split("/");
    if (what === "me") return { owner: true };
    if (what === "site") return structuredClone({ contact: store.contact, works: store.works.map((w, i) => ({ ...w, main: !i })) });
    if (what === "contact") store.contact = body;
    if (what === "photos") {
      const key = crypto.randomUUID();
      store.photos[key] = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(body); });
      return { id: key };
    }
    if (what === "main") store.works.sort((a, b) => (b.id === id) - (a.id === id));
    if (what === "works") {
      if (method === "POST") store.works.splice(body.main || !store.works.length ? 0 : 1, 0, { ...body, id: crypto.randomUUID() });
      if (method === "PUT") store.works = store.works.map(w => w.id === id ? { ...body, id } : w).sort((a, b) => (body.main && b.id === id) - (body.main && a.id === id));
      if (method === "DELETE") store.works = store.works.filter(w => w.id !== id);
    }
    await save();
    return {};
  };
}
