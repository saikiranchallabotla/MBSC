// Only for the trial copy: stands in for the server and keeps everything in this browser.
{
  // The projects and photos of the live website, copied by build.sh
  let store = { ...window.previewData, company: {}, enquiries: [], photos: {} };
  const db = new Promise(ok => { try { const r = indexedDB.open("mbsc-preview-2", 1); r.onupgradeneeded = () => r.result.createObjectStore("s"); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
  const ready = db.then(d => d && new Promise(ok => { const r = d.transaction("s").objectStore("s").get("site"); r.onsuccess = () => { if (r.result) store = r.result; ok(); }; r.onerror = ok; }));
  const save = async () => { const d = await db; if (d) d.transaction("s", "readwrite").objectStore("s").put(store, "site"); };
  window.previewPhoto = id => store.photos[id] || `photos/${id}.jpg`;
  window.previewApi = async (method, path, body) => {
    await ready;
    const [what, id] = path.split("/");
    if (what === "me") return { owner: true };
    if (what === "site") return structuredClone({ contact: store.contact, company: store.company, works: store.works.map((w, i) => ({ ...w, main: !i })) });
    if (what === "enquiries") {
      if (method === "GET") return structuredClone({ enquiries: store.enquiries });
      store.enquiries = store.enquiries.filter(e => method !== "DELETE" || e.id !== id).map(e => e.id === id ? { ...e, ...body } : e);
    }
    if (what === "enquiry") store.enquiries.unshift({ ...body, made: Date.now(), done: false });
    if (what === "company") store.company = body;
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
