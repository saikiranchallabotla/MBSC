// Owner area: sign in, add or change completed works, change contact details.
// The server checks the sign-in on every change; this file only draws the screens.
const MAX_PHOTOS = 10; // in each stage

// Lets the owner put this page on the phone's home screen. Customers are not asked to.
document.head.append(el("link", { rel: "manifest", href: "owner.webmanifest" }), el("meta", { name: "apple-mobile-web-app-capable", content: "yes" }), el("meta", { name: "apple-mobile-web-app-title", content: "MBSC" }));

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
  for (let side = 2200, q = .86; ; side *= .8, q -= .05) {
    const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = el("canvas", { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, "image/jpeg", q));
    if (blob.size < 1.5e6 || side < 500) return blob;
  }
}

// Requests sent from the quote form
function drawEnquiries() {
  const box = el("div", { className: "box full", id: "enquiries" }, el("h3", {}, "Enquiries"));
  const say = status(), list = el("div", { className: "leads" });
  const load = async () => {
    try {
      const { enquiries = [] } = await api("GET", "enquiries"), fresh = enquiries.filter(e => !e.done).length;
      box.firstChild.textContent = fresh ? `Enquiries: ${fresh} new` : "Enquiries";
      list.replaceChildren(...(enquiries.length ? enquiries.map(card) : [el("p", {}, "No enquiries yet. When a customer sends the form, it will appear here.")]));
    } catch (err) { failed(say, err); }
  };
  const act = (text, run) => { const b = el("button", { type: "button", async onclick() { b.disabled = true; try { await run(b); await load(); } catch (err) { failed(say, err); } b.disabled = false; } }, text); return b; };
  // The way the customer asked for comes first
  const reply = e => {
    const n = e.phone.replace(/\D/g, ""), to = n.length === 10 ? "91" + n : n.length === 11 && n[0] === "0" ? "91" + n.slice(1) : n;
    const hello = encodeURIComponent(`Hello ${e.name}, this is MBSC Constructions. Thank you for your enquiry.`), out = [];
    if (n) out.push(el("a", { className: "btn", href: `https://wa.me/${to}?text=${hello}`, target: "_blank", rel: "noopener" }, "WhatsApp"), el("a", { className: "btn line", href: "tel:+" + to }, "Call"));
    if (e.email) out.push(el("a", { className: n ? "btn line" : "btn", href: `mailto:${e.email}?subject=${encodeURIComponent("Your enquiry to MBSC Constructions")}&body=${hello}` }, "Email"));
    return out;
  };
  const card = e => el("div", { className: "lead-item" + (e.done ? " done" : "") }, el("h4", {}, e.name + (e.done ? " (done)" : "")),
    el("small", {}, new Date(e.made).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })),
    el("p", {}, e.phone || e.email),
    el("div", { className: "row" }, ...reply(e)),
    el("p", {}, [e.by ? `Wants a reply ${e.by === "email" ? "by email" : "on WhatsApp"}` : e.kind === "visit" ? "Wants a site visit" : "Wants a call", (e.jobs || []).length && "Work: " + e.jobs.join(", "), e.place && "Site: " + e.place, e.phone && e.email && "Email: " + e.email, e.project && "Similar to: " + e.project, e.note].filter(Boolean).join("\n")),
    act(e.done ? "Mark as new" : "Mark as done", () => api("PUT", "enquiries/" + e.id, { done: !e.done })),
    act("Delete", async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Yes, delete it"; b.disabled = false; return new Promise(() => {}); } await api("DELETE", "enquiries/" + e.id); }));
  box.append(say, list);
  load();
  return box;
}

// Every heading, line and number of the website, in English and in Telugu
const PARTS = [["top", "Top of the website"], ["num", "Numbers"], ["s-plan", "Services: Plan"], ["s-clear", "Services: Clear the site"], ["s-cutting", "Services: Cut and chip"], ["s-repair", "Services: Repair"], ["s-build", "Services: Build"], ["s-services", "Services: Wiring and plumbing"], ["s-finish", "Services: Interiors"], ["s-outdoor", "Services: Outdoor"], ["about", "About us"], ["step", "What happens after you contact us"], ["contact", "Contact"]];
function drawWords() {
  const say = status(), list = el("div", { className: "wide" }, "Loading"), rows = [];
  const save = el("button", { className: "btn" }, "Save words");
  const box = el("form", { className: "box full", id: "words", async onsubmit(e) {
    e.preventDefault();
    const changed = rows.filter(r => r.en.value.trim() !== r.was[0] || r.te && r.te.value.trim() !== r.was[1]);
    if (!changed.length) return tell(say, "Nothing was changed.");
    const empty = changed.find(r => !r.en.value.trim());
    if (empty) { empty.en.closest("details").open = true; empty.en.focus(); return tell(say, "Please do not leave the English words empty.", true); }
    save.disabled = true;
    try {
      const words = {};
      for (const r of changed) words[r.id] = { en: r.en.value.trim(), te: r.te ? r.te.value.trim() : "" };
      await api("PUT", "words", { words });
      for (const r of changed) {
        const { en, te } = words[r.id], place = document.querySelector(`[data-w="${r.id}"]`);
        r.was = [en, te];
        newWord(en, te);
        if (place.dataset.n) place.dataset.n = en;
        (place.querySelector("button") || place).textContent = document.documentElement.lang === "te" && te ? te : en;
      }
      tell(say, "Saved. Everyone sees the new words within a minute.");
    } catch (err) { failed(say, err); }
    save.disabled = false;
  } }, el("h3", { className: "wide" }, "Words and numbers on the website"), el("p", { className: "wide" }, "Open a part, change the words, then save. If you change the English, please change the Telugu too."), list, say, el("div", { className: "wide" }, save));
  fetch("./", { cache: "no-store" }).then(r => r.text()).then(html => {
    const page = new DOMParser().parseFromString(html, "text/html");
    list.replaceChildren(...PARTS.map(([part, name]) => el("details", {}, el("summary", {}, name), ...[...page.querySelectorAll(`[data-w^="${part}-"]`)].map(x => {
      const id = x.dataset.w, en = x.textContent.replace(/\s+/g, " ").trim(), digits = !!x.dataset.n, te = digits ? "" : toTelugu(en) || "";
      const put = (value, maxLength) => digits ? el("input", { value, inputMode: "numeric", maxLength: 6 }) : el("textarea", { value, rows: value.length > 60 ? 3 : 1, maxLength });
      const row = { id, was: [en, te], en: put(en, 600), te: digits ? null : put(te, 900) };
      rows.push(row);
      return el("div", { className: "pair" }, field(digits ? "Number" : "English", row.en), row.te ? field("Telugu", row.te) : null);
    }))));
  }).catch(() => { list.textContent = "The words could not be loaded. Please open this page again."; });
  return box;
}

function drawPassword() {
  const say = status(), inp = (id, auto) => el("input", { id, type: "password", required: true, autocomplete: auto, maxLength: 100 }), old = inp("oldpass", "current-password"), next = inp("nextpass", "new-password"), again = inp("againpass", "new-password");
  return el("form", { className: "box full", id: "newpass", async onsubmit(e) {
    e.preventDefault();
    if (next.value.length < 10) { next.focus(); return tell(say, "The new password needs at least 10 characters.", true); }
    if (next.value !== again.value) { again.focus(); return tell(say, "The two new passwords are not the same.", true); }
    try { await api("PUT", "password", { old: old.value, next: next.value }); e.target.reset(); tell(say, "Saved. Use the new password from now on. Other phones have to sign in again."); }
    catch (err) { failed(say, err); }
  } }, el("h3", { className: "wide" }, "Change your password"), field("Present password", old), field("New password", next), field("New password again", again), say, el("div", { className: "wide" }, el("button", { className: "btn" }, "Change password")));
}

// Alerts on this phone or computer when a customer sends an enquiry
function drawAlerts() {
  const say = status(), text = el("p", {}), row = el("div", { className: "row" }), box = el("div", { className: "box full", id: "alerts" }, el("h3", {}, "Alerts on this phone"), text, row, say);
  const put = (words, ...buttons) => { text.textContent = words; row.replaceChildren(...buttons.map(([name, run, line]) => { const b = el("button", { type: "button", className: "btn" + (line ? " line" : ""), async onclick() { b.disabled = true; tell(say, ""); try { await run(); } catch (err) { failed(say, err); } b.disabled = false; } }, name); return b; })); };
  if (window.previewApi) { put("On the live website, a button here turns on alerts. Your phone then shows a message for every new enquiry."); return box; }
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    put(iphone ? "On an iPhone, first tap the Share button of Safari and choose \"Add to Home Screen\". Then open MBSC from your home screen, sign in, and turn on alerts here." : "This browser cannot show alerts. Please open this page in Chrome on your phone.");
    return box;
  }
  const bytes = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const on = sub => put("Alerts are on. This phone shows a message for every new enquiry.",
    ["Send a test alert", async () => { await api("POST", "alerttest", { endpoint: sub.endpoint }); tell(say, "Sent. It should appear on this phone in a few seconds."); }],
    ["Turn off", async () => { await api("DELETE", "alert", { endpoint: sub.endpoint }); await sub.unsubscribe(); off(); }, true]);
  const off = () => put("Turn this on once, and this phone shows a message as soon as a customer sends an enquiry.", ["Turn on alerts", async () => {
    if (await Notification.requestPermission() !== "granted") return tell(say, "Alerts are blocked for this website. Please allow notifications for mbscconstructions.com in your phone's browser settings, then try again.", true);
    const reg = await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;
    let sub;
    try { sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes((await api("GET", "alertkey")).key) }); }
    catch (err) { if (err.status) throw err; throw new Error("This phone could not turn on alerts. Please check your internet and try again."); }
    await api("POST", "alert", { endpoint: sub.endpoint });
    on(sub);
  }]);
  text.textContent = "Checking";
  navigator.serviceWorker.getRegistration().then(reg => reg && reg.pushManager.getSubscription()).then(async sub => {
    if (!sub || Notification.permission !== "granted") return off();
    on(sub);
    await api("POST", "alert", { endpoint: sub.endpoint }); // keeps the server's list right
  }).catch(err => { if (!row.children.length) off(); if (err.status === 401) failed(say, err); });
  return box;
}

function drawDesk(editing) {
  const w = editing || {};
  const stages = stagesOf(w);

  // Add or edit a work
  const title = el("input", { id: "wtitle", required: true, maxLength: 100, value: w.title || "", placeholder: "Example: Two-floor house" });
  const type = el("select", { id: "wtype" }, ...JOBS.map(j => el("option", {}, j)));
  if (w.type) type.value = w.type;
  const place = el("input", { id: "wplace", maxLength: 80, value: w.place || "", placeholder: "Area and town" });
  const year = el("input", { id: "wyear", inputMode: "numeric", maxLength: 4, pattern: "[0-9]{4}", title: "Four digits", value: w.year || "" });
  const note = el("textarea", { id: "wnote", rows: 3, maxLength: 1000, value: w.note || "" });
  // Main project or one of the others. There is always exactly one main project.
  const current = site.works.find(x => x.main), isMain = !current || current.id === w.id;
  const spot = (id, text, on) => el("label", {}, el("input", { type: "radio", name: "spot", id, checked: on, disabled: isMain, onchange: () => tellSpot() }), el("span", {}, text));
  const mainBox = spot("spot-main", "Main project", isMain), otherBox = spot("spot-other", "Other projects", !isMain);
  const hint = el("p", {});
  const tellSpot = () => hint.textContent = !current ? "Your first project is the main project."
    : isMain ? "This is your main project. To change it, choose Make main next to another project."
    : mainBox.firstChild.checked ? `This will be shown on top. "${current.title}" will move to Other projects.`
    : "Customers will see this after they click See all.";
  tellSpot();
  const where = el("fieldset", { className: "wide" }, el("legend", {}, "Where should it be shown?"), el("div", { className: "chips" }, mainBox, otherBox), hint);

  const say = status(), save = el("button", { className: "btn" }, editing ? "Save changes" : "Add to website");
  let busy = 0;

  // One upload box for each stage of the project
  const HELP = { before: "How the place looked before the work", planning: "Drawings, layouts and designs", execution: "Work going on at the site", final: "The finished work. The first photo here is the project's main picture" };
  const boxes = STAGES.map(([key, name]) => {
    const photos = stages[key];
    const pick = el("input", { type: "file", id: "photos-" + key, accept: "image/*", multiple: true });
    const thumbs = el("div", { className: "thumbs" });
    const draw = () => thumbs.replaceChildren(...photos.map((p, i) => el("div", {}, el("img", { src: photoUrl(p), alt: `${name}, photo ${i + 1}` }),
      el("button", { type: "button", onclick() { photos.splice(i, 1); draw(); } }, "Remove"),
      i ? el("button", { type: "button", onclick() { photos.unshift(...photos.splice(i, 1)); draw(); } }, "Make first") : null)));
    draw();
    pick.onchange = async () => {
      const files = [...pick.files];
      pick.value = ""; pick.disabled = save.disabled = true; busy++;
      let bad;
      try {
        let n = 0;
        for (const f of files) {
          if (photos.length >= MAX_PHOTOS) throw new Error(`Only ${MAX_PHOTOS} photos fit in ${name}.`);
          tell(say, `Uploading ${name} photo ${++n} of ${files.length}`);
          photos.push((await api("POST", "photos", await shrink(f))).id);
          draw();
        }
      } catch (err) { bad = err; }
      pick.disabled = false; save.disabled = --busy > 0;
      if (bad) failed(say, bad); else if (!busy) tell(say, "Photos ready.");
    };
    return el("div", { className: "wide stagebox" }, el("label", { className: "drop" }, name + " photos", el("small", {}, HELP[key]), pick), thumbs);
  });
  const form = el("form", { async onsubmit(e) {
    e.preventDefault();
    if (!Object.values(stages).flat().length) return tell(say, "Please add at least one photo.", true);
    save.disabled = true;
    const body = { title: title.value, type: type.value, place: place.value, year: year.value, note: note.value, stages, main: mainBox.firstChild.checked };
    try {
      await (editing ? api("PUT", "works/" + w.id, body) : api("POST", "works", body));
      await loadSite();
      drawDesk();
      tell(document.querySelector("#owner .say2"), editing ? "Changes saved." : "Added. Customers can see it now.");
    } catch (err) { failed(say, err); save.disabled = false; }
  } }, el("h3", { className: "wide" }, editing ? "Edit this project" : "Add a project"),
    where,
    ...boxes,
    field("Name of the project", title, true), field("Type of work", type), field("Year completed", year), field("Place", place, true), field("Short description", note, true), say,
    el("div", { className: "wide row" }, save, editing ? el("button", { type: "button", className: "btn line", onclick: () => drawDesk() }, "Cancel") : null));

  // Works already on the website
  const lsay = status();
  const list = el("div", { className: "box" }, el("h3", {}, "On the website now"), lsay,
    ...(site.works.length ? site.works.flatMap((x, i) => {
      const make = el("button", { type: "button", async onclick() {
        make.disabled = true;
        try { await api("PUT", "main/" + x.id); await loadSite(); drawDesk(); tell(document.querySelector("#owner .side .say2"), `"${x.title}" is now the main project.`); }
        catch (err) { failed(lsay, err); make.disabled = false; }
      } }, "Make main");
      const del = el("button", { type: "button", async onclick() {
        if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = "Yes, delete it"; return; }
        del.disabled = true;
        try { await api("DELETE", "works/" + x.id); await loadSite(); drawDesk(); } catch (err) { failed(lsay, err); del.disabled = false; }
      } }, "Delete");
      return [i < 2 ? el("h4", {}, x.main ? "Main project" : "Other projects") : "", el("div", { className: "item" }, el("img", { src: photoUrl(coverOf(x)), alt: "" }), el("div", {}, el("b", {}, x.title), el("p", {}, details(x)),
        el("button", { type: "button", onclick() { drawDesk(x); $("owner").scrollIntoView(); } }, "Edit"), x.main ? null : make, del))];
    }) : [el("p", {}, "No projects yet. Add your first one.")]));

  // Contact details
  const c = site.contact, csay = status();
  const inp = (id, value, type = "text") => el("input", { id: "c" + id, type, maxLength: 200, value: value || "" });
  const cp = inp("phone", c.phone, "tel"), cw = inp("whatsapp", "", "tel"), ce = inp("email", c.email, "email"), ca = inp("address", c.address), ci = inp("instagram", c.instagram == null ? "mbscconstructionss" : c.instagram);
  // The number is kept private, so it is asked from the server only here
  const known = window.previewApi ? Promise.resolve({ contact: c }) : api("GET", "contact");
  cw.disabled = true;
  known.then(d => { cw.value = d.contact.whatsapp || ""; cw.disabled = false; }).catch(err => failed(csay, err));
  const way = (id, text) => el("label", {}, el("input", { type: "checkbox", id: "by-" + id, checked: ways().includes(id) }), el("span", {}, text));
  const byWa = way("whatsapp", "WhatsApp"), byMail = way("email", "Email");
  const contact = el("form", { className: "box full", id: "reach", async onsubmit(e) {
    e.preventDefault();
    const by = [byWa, byMail].map(x => x.firstChild).filter(x => x.checked).map(x => x.id.slice(3));
    if (cw.disabled) return tell(csay, "Please wait a moment and try again.", true);
    if (!by.length) return tell(csay, "Choose WhatsApp, email or both.", true);
    if (by.includes("whatsapp") && !cw.value && !cp.value) { cw.focus(); return tell(csay, "Write your WhatsApp number, or untick WhatsApp.", true); }
    if (by.includes("email") && !ce.value) { ce.focus(); return tell(csay, "Write your email, or untick Email.", true); }
    for (const n of [cp, cw]) if (n.value && tenDigits(n.value).length !== 10) return tell(csay, "Phone numbers need 10 digits.", true);
    try { await api("PUT", "contact", { by, phone: cp.value, whatsapp: cw.value, email: ce.value, address: ca.value, instagram: ci.value }); await loadSite(); tell(csay, "Saved. Customers now see this on the website."); }
    catch (err) { failed(csay, err); }
  } }, el("h3", { className: "wide" }, "How customers contact you"),
    el("fieldset", { className: "wide" }, el("legend", {}, "Receive enquiries by"), el("div", { className: "chips" }, byWa, byMail)),
    field("Your WhatsApp number (not shown on the website)", cw), field("Your email (for the Gmail button on the website)", ce), field("Phone number to show on the website, if you like", cp), field("Office address", ca), field("Instagram ID or link", ci), csay,
    el("div", { className: "wide" }, el("button", { className: "btn" }, "Save details")));

  $("owner").replaceChildren(el("div", { className: "in" },
    el("div", { className: "row" }, el("h2", { style: "margin-right:auto" }, "Manage your website"),
      el("a", { className: "btn line", href: "#top" }, "View website"),
      window.previewApi ? null : el("button", { className: "btn", type: "button", async onclick() { await api("POST", "logout").catch(() => {}); drawLogin(); } }, "Sign out")),
    window.previewApi ? el("p", { className: "note" }, "This is a trial copy. What you add here is kept only in this browser, and no password is asked. The live website will ask for your password.") : null,
    el("div", { className: "row goto" }, ...[["Enquiries", "#enquiries"], ["Contact details", "#reach"], ["Projects and photos", ".cols"], ["Words and numbers", "#words"], ["Password", "#newpass"]].map(([name, to]) =>
      el("button", { type: "button", className: "btn line", onclick() { $("owner").querySelector(to).scrollIntoView({ behavior: "smooth" }); } }, name))),
    drawAlerts(), drawEnquiries(), contact,
    el("div", { className: "cols" }, form, el("div", { className: "side" }, list)), drawWords(), window.previewApi ? null : drawPassword()));
}
