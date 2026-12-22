// Owner area: sign in, add or change completed works, change contact details.
// The server checks the sign-in on every change; this file only draws the screens.
const MAX_PHOTOS = 10;

async function openOwner() {
  const { owner } = await api("GET", "me").catch(() => ({}));
  owner ? drawDesk() : drawLogin();
}

const field = (label, input, wide) => el("label", { className: "f" + (wide ? " wide" : "") }, label, input);
const status = () => { const p = el("p", { className: "say2 wide" }); p.setAttribute("role", "status"); return p; };
function tell(p, text, bad) { p.textContent = text; p.classList.toggle("bad", !!bad); }
function failed(p, err) { if (err.status === 401) drawLogin("Please sign in again."); else tell(p, err.message, true); }

function drawLogin(message = "") {
  const pass = el("input", { type: "password", id: "ownerpass", autocomplete: "current-password", required: true });
  const say = status(), btn = el("button", { className: "btn" }, "Sign in");
  tell(say, message, true);
  $("owner").replaceChildren(el("div", { className: "in" }, el("h2", {}, "Owner login"),
    el("form", { className: "login", async onsubmit(e) {
      e.preventDefault(); btn.disabled = true;
      try { await api("POST", "login", { password: pass.value }); drawDesk(); }
      catch (err) { tell(say, err.message, true); btn.disabled = false; }
    } }, field("Password", pass), say, el("div", {}, btn))));
}

// Makes a phone photo small enough to load fast. This also removes the location stored in it.
async function shrink(file) {
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { throw new Error(`"${file.name}" could not be opened. Please use a JPG or PNG photo.`); }
  for (let side = 1600, q = .82; ; side *= .8, q -= .05) {
    const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = el("canvas", { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, "image/jpeg", q));
    if (blob.size < 1.5e6 || side < 500) return blob;
  }
}

function drawDesk(editing) {
  const w = editing || { photos: [] };
  let photos = [...w.photos];

  // Add or edit a work
  const title = el("input", { id: "wtitle", required: true, maxLength: 100, value: w.title || "", placeholder: "Example: Two-floor house" });
  const type = el("select", { id: "wtype" }, ...JOBS.map(j => el("option", {}, j)));
  if (w.type) type.value = w.type;
  const place = el("input", { id: "wplace", maxLength: 80, value: w.place || "", placeholder: "Area and town" });
  const year = el("input", { id: "wyear", inputMode: "numeric", maxLength: 4, pattern: "[0-9]{4}", title: "Four digits", value: w.year || "" });
  const note = el("textarea", { id: "wnote", rows: 3, maxLength: 1000, value: w.note || "" });
  const pick = el("input", { type: "file", id: "wphotos", accept: "image/*", multiple: true });
  const thumbs = el("div", { className: "thumbs" }), say = status();
  const save = el("button", { className: "btn" }, editing ? "Save changes" : "Add to website");
  const drawThumbs = () => thumbs.replaceChildren(...photos.map((p, i) => el("div", {}, el("img", { src: photoUrl(p), alt: "Photo " + (i + 1) }),
    el("button", { type: "button", onclick() { photos.splice(i, 1); drawThumbs(); } }, "Remove"),
    i ? el("button", { type: "button", onclick() { photos.unshift(...photos.splice(i, 1)); drawThumbs(); } }, "Make first") : null)));
  drawThumbs();
  pick.onchange = async () => {
    const files = [...pick.files];
    pick.value = ""; save.disabled = pick.disabled = true;
    try {
      let n = 0;
      for (const f of files) {
        if (photos.length >= MAX_PHOTOS) throw new Error(`Only ${MAX_PHOTOS} photos fit in one work.`);
        tell(say, `Uploading photo ${++n} of ${files.length}`);
        photos.push((await api("POST", "photos", await shrink(f))).id);
        drawThumbs();
      }
      tell(say, "Photos ready.");
    } catch (err) { failed(say, err); }
    save.disabled = pick.disabled = false;
  };
  const form = el("form", { async onsubmit(e) {
    e.preventDefault();
    if (!photos.length) return tell(say, "Please add at least one photo.", true);
    save.disabled = true;
    const body = { title: title.value, type: type.value, place: place.value, year: year.value, note: note.value, photos };
    try {
      await (editing ? api("PUT", "works/" + w.id, body) : api("POST", "works", body));
      await loadSite();
      drawDesk();
      tell(document.querySelector("#owner .say2"), editing ? "Changes saved." : "Added. Customers can see it now.");
    } catch (err) { failed(say, err); save.disabled = false; }
  } }, el("h3", { className: "wide" }, editing ? "Edit this work" : "Add a completed work"),
    el("div", { className: "wide" }, el("label", { className: "drop" }, "Choose photos", pick), thumbs),
    field("Name of the work", title, true), field("Type of work", type), field("Year completed", year), field("Place", place, true), field("Short description", note, true), say,
    el("div", { className: "wide row" }, save, editing ? el("button", { type: "button", className: "btn line", onclick: () => drawDesk() }, "Cancel") : null));

  // Works already on the website
  const lsay = status();
  const list = el("div", { className: "box" }, el("h3", {}, "On the website now"), lsay,
    ...(site.works.length ? site.works.map(x => {
      const del = el("button", { type: "button", async onclick() {
        if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = "Yes, delete it"; return; }
        del.disabled = true;
        try { await api("DELETE", "works/" + x.id); await loadSite(); drawDesk(); } catch (err) { failed(lsay, err); del.disabled = false; }
      } }, "Delete");
      return el("div", { className: "item" }, el("img", { src: photoUrl(x.photos[0]), alt: "" }), el("div", {}, el("b", {}, x.title), el("p", {}, details(x)),
        el("button", { type: "button", onclick() { drawDesk(x); $("owner").scrollIntoView(); } }, "Edit"), del));
    }) : [el("p", {}, "No works yet. Add your first one.")]));

  // Contact details
  const c = site.contact, csay = status();
  const inp = (id, value, type = "text") => el("input", { id: "c" + id, type, maxLength: 200, value: value || "" });
  const cp = inp("phone", c.phone, "tel"), cw = inp("whatsapp", c.whatsapp, "tel"), ce = inp("email", c.email, "email"), ca = inp("address", c.address);
  const contact = el("form", { async onsubmit(e) {
    e.preventDefault();
    for (const n of [cp, cw]) if (n.value && tenDigits(n.value).length !== 10) return tell(csay, "Phone numbers need 10 digits.", true);
    try { await api("PUT", "contact", { phone: cp.value, whatsapp: cw.value, email: ce.value, address: ca.value }); await loadSite(); tell(csay, "Contact details saved."); }
    catch (err) { failed(csay, err); }
  } }, el("h3", { className: "wide" }, "Contact details"), field("Phone", cp, true), field("WhatsApp, if different", cw, true), field("Email", ce, true), field("Office address", ca, true), csay,
    el("div", { className: "wide" }, el("button", { className: "btn" }, "Save details")));

  $("owner").replaceChildren(el("div", { className: "in" },
    el("div", { className: "row" }, el("h2", { style: "margin-right:auto" }, "Manage your website"),
      el("a", { className: "btn line", href: "#top" }, "View website"),
      window.previewApi ? null : el("button", { className: "btn", type: "button", async onclick() { await api("POST", "logout").catch(() => {}); drawLogin(); } }, "Sign out")),
    window.previewApi ? el("p", { className: "note" }, "This is a trial copy. What you add here is kept only in this browser, and no password is asked. The live website will ask for your password.") : null,
    el("div", { className: "cols" }, form, el("div", { className: "side" }, list, contact))));
}
