// Public side of the website: works gallery, contact details and enquiry form.
const $ = id => document.getElementById(id);
const JOBS = ["Building construction", "Interior design", "Civil works", "Dismantling", "JCB works", "Wall cutting", "Waterproofing", "Internal electrical",
  "Architectural layouts", "3D house designs", "Permissions and soil testing", "Earthwork", "Tipper hire", "Saw cutting", "Core cutting", "Chipping", "Strengthening", "Rebar fixing",
  "Steel works", "Plumbing", "Solar and AC", "CCTV and fire safety", "Tiles and granite", "Windows and doors", "Roads and paving", "Sumps and septic tanks", "Borewells and gardens"];
const FIRST = 8; // services shown in the enquiry form before "Show all services"
// Every project is shown in this order. A project without stages counts as finished photos only.
const SLIDE = 3000, REST = 6000; // time on each photo, and the wait after someone moves the photos by hand
const STAGES = [["before", "Before"], ["planning", "Planning"], ["execution", "Execution"], ["final", "Final"]];
const stagesOf = w => Object.fromEntries(STAGES.map(([key]) => [key, [...(w.stages ? w.stages[key] || [] : key === "final" ? w.photos || [] : [])]]));
const coverOf = w => { const s = stagesOf(w); return (s.final[0] || s.execution[0] || s.planning[0] || s.before[0]); };
const site = { contact: {}, works: [] };

// Talks to the server. The preview copy replaces this with its own version.
const api = window.previewApi || (async (method, path, body) => {
  const raw = body instanceof Blob;
  const res = await fetch("/api/" + path, {
    method, body: raw ? body : body && JSON.stringify(body),
    headers: body ? { "content-type": raw ? body.type : "application/json" } : {}
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Something went wrong. Please try again."), { status: res.status, field: data.field });
  return data;
});
const photoUrl = id => window.previewPhoto ? window.previewPhoto(id) : `/api/photo/${id}?hd`;

// el("a", {href}, child, child): text is always added as text, never as HTML
function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.filter(k => k != null && k !== ""));
  return node;
}
const tenDigits = s => String(s || "").replace(/\D/g, "").slice(-10);
// The owner chooses in the owner area how customers may reach them: WhatsApp, unless they add email.
// The page never gets the WhatsApp number, only whether there is one. The server opens the chat (/api/wa).
const ways = () => site.contact.by && site.contact.by.length ? site.contact.by : ["whatsapp"];
const whatsapp = () => ways().includes("whatsapp") && !!site.contact.whatsapp;
const mailbox = () => ways().includes("email") || !whatsapp() ? site.contact.email || "" : "";
const waLink = text => whatsapp() && "/api/wa?text=" + encodeURIComponent(text);
const mailLink = text => mailbox() && `mailto:${mailbox()}?subject=${encodeURIComponent("Work enquiry")}&body=` + encodeURIComponent(text);

// WhatsApp or email: the customer picks one, and only that field is asked. p is "q", "p" or "f" (the full form).
const byOf = p => $(p + "-by").querySelector("input:checked").value;
function askBy(p) {
  const by = byOf(p), k = p === "f" ? "" : p + "-";
  for (const [id, on] of [["tel", by === "whatsapp"], ["email", by === "email"]]) { const f = $(k + id); f.disabled = !on; f.parentNode.hidden = !on; }
  if (p === "f") $("send").textContent = by === "email" ? "Send by email" : whatsapp() ? "Send on WhatsApp" : "Send enquiry";
}
function drawWays() {
  for (const p of ["q", "p", "f"]) {
    const open = ways();
    const radios = [...$(p + "-by").querySelectorAll("input")];
    $(p + "-by").hidden = open.length < 2;
    if (open.length && !open.includes(byOf(p))) radios.find(r => open.includes(r.value)).checked = true;
    askBy(p);
  }
}
for (const p of ["q", "p", "f"]) $(p + "-by").addEventListener("change", () => {
  askBy(p);
  for (const id of ["tel", "email"]) $((p === "f" ? "" : p + "-") + id).parentNode.style.animation = "none"; // the other field is there at once
});

// A long email address gets smaller letters instead of a second line
function oneLine() {
  for (const a of document.querySelectorAll("#info a:not(.chat)")) {
    a.style.fontSize = "";
    const room = a.parentNode.clientWidth, full = a.offsetWidth;
    if (room && full > room) a.style.fontSize = Math.floor(parseFloat(getComputedStyle(a).fontSize) * room / full * 10) / 10 + "px";
  }
}
addEventListener("resize", oneLine);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(oneLine);

function drawContact() {
  const { phone, address } = site.contact, email = mailbox(), wa = whatsapp(), info = $("info"), quick = $("quick");
  info.replaceChildren();
  const add = (label, text, href) => text && info.append(el("dt", {}, label), el("dd", {}, href ? el("a", { href }, text) : text));
  add("Phone", phone, "tel:+91" + tenDigits(phone));
  if (wa) {
    const chat = el("a", { className: "btn chat", href: waLink("Hello MBSC Constructions, I have an enquiry."), target: "_blank", rel: "noopener" });
    chat.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15L2 22l5.100-1.300A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.300 14.700l-.4-.2-2.700.7.7-2.600-.2-.4A8 8 0 0 1 12 4zM8.700 7.500c-.3 0-.7.1-1 .5-.4.4-1.100 1-1.100 2.400s1 2.700 1.200 2.900c.1.200 2 3.100 4.900 4.200 2.400 1 2.900.8 3.400.7.600 0 1.800-.7 2-1.400.3-.7.3-1.300.2-1.400l-.6-.4-1.900-.9c-.3-.1-.5-.1-.7.1l-.9 1.100c-.1.200-.3.200-.6.100a7 7 0 0 1-3.500-3.100c-.1-.3 0-.4.1-.6l.6-.8c.1-.2.1-.3 0-.5l-.9-2.100c-.2-.6-.5-.6-.7-.6z"/></svg>Chat on WhatsApp';
    info.append(el("dt", {}, "WhatsApp"), el("dd", {}, chat));
  }
  add("Email", email, "mailto:" + email);
  add("Office", address);
  drawWays();
  oneLine();
  quick.replaceChildren();
  if (phone) quick.append(el("a", { className: "btn", href: "tel:+91" + tenDigits(phone) }, "Call"));
  if (wa && phone) quick.append(el("a", { className: "btn line", href: waLink("Hello MBSC Constructions, I have an enquiry.") }, "WhatsApp"));
  // The round WhatsApp button that stays on the screen
  $("wa").href = wa ? waLink("Hello MBSC Constructions, I have an enquiry.") : "";
  $("wa").hidden = !wa;
  // The Gmail button: a phone opens its own mail app, a computer opens Gmail
  const box = site.contact.email, hello = encodeURIComponent("Hello MBSC Constructions,\n\n"), desk = matchMedia("(hover: hover) and (pointer: fine)").matches;
  $("gm").hidden = !box;
  if (box) {
    $("gm").href = desk ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(box)}&su=Work%20enquiry&body=${hello}` : `mailto:${box}?subject=Work%20enquiry&body=${hello}`;
    $("gm").target = desk ? "_blank" : "";
  }
  // Instagram, if the owner has one
  const insta = site.contact.instagram;
  if (insta != null) {
    for (const a of document.querySelectorAll("#insta,.ig,#ig")) { a.href = `https://www.instagram.com/${insta}/`; a.hidden = !insta; }
    $("insta-name").hidden = !insta;
  }
  quick.hidden = !quick.children.length;
  document.body.classList.toggle("quick", !quick.hidden);
}

let shown = "All", opened = false; // opened: "See all projects" was clicked
const details = w => [w.type, w.place, w.year].filter(Boolean).join(", ");
function drawWorks() {
  document.querySelectorAll("[data-work]").forEach(n => n.hidden = !site.works.length);
  const types = ["All", ...JOBS.filter(j => site.works.some(w => w.type === j))];
  if (!opened || !types.includes(shown)) shown = "All";
  $("filter").hidden = !opened || types.length < 3;
  $("filter").replaceChildren(...types.map(t => {
    const b = el("button", { type: "button", onclick() { shown = t; drawWorks(); $("filter").querySelector("[aria-pressed=true]").focus(); } }, t);
    b.setAttribute("aria-pressed", t === shown);
    return b;
  }));
  // The server puts the main project first. The others appear below it after "See all projects".
  const list = opened ? site.works.filter(w => shown === "All" || w.type === shown) : site.works.slice(0, 1);
  $("all-work").hidden = site.works.length < 2;
  $("all-work").textContent = opened ? "Show less" : `See all ${site.works.length} projects`;
  $("all-work").setAttribute("aria-expanded", opened);
  seen.disconnect();
  $("grid").replaceChildren(...list.map(w => projectCard(w)));
  for (const card of $("grid").children) seen.observe(card);
}
let toggled = 0;
const doubleClick = () => performance.now() - toggled < 600; // the second click of a double click must do nothing
$("all-work").onclick = () => {
  if (doubleClick()) return;
  toggled = performance.now();
  opened = !opened;
  drawWorks();
  if (!opened) $("work").scrollIntoView();
};

const shotsOf = w => STAGES.flatMap(([key, name]) => stagesOf(w)[key].map((id, i, all) => ({ id, key, name, i, n: all.length })));

// A project's card. Its photos move by themselves while the card is on screen.
// Thin lines on the photo show how many there are and which one is on. The round button on the photo stops and starts them.
const lines = shots => el("div", { className: "lines", ariaHidden: "true" }, ...(shots.length > 1 ? shots.map(() => el("i")) : []));
function fill(box, at, run) {
  [...box.children].forEach((x, i) => { x.className = i < at ? "past" : ""; if (i === at) { void x.offsetWidth; x.className = run ? "now" : "past"; } });
}
function holder(onclick) {
  const text = el("span", { className: "sr" }), b = el("button", { type: "button", className: "hold", onclick });
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="ps" d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/><path class="pl" d="M8 5l11 7-11 7z"/></svg>';
  b.append(text);
  b.show = on => { b.classList.toggle("off", !on); text.textContent = on ? "Pause photos" : "Play photos"; };
  return b;
}
let moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const seen = new IntersectionObserver(list => list.forEach(e => e.target.onSeen(e.intersectionRatio >= .5)), { threshold: [0, .5] });
// The card shows the start of the description. The whole of it is in the project itself.
const brief = s => s.length <= 170 ? s : s.slice(0, 160).replace(/[\s,.;:–-]*\s\S*$/, "") + "…";
function projectCard(w) {
  const shots = shotsOf(w);
  let at = moving ? 0 : Math.max(0, shots.findIndex(s => s.id === coverOf(w))), timer, onScreen = false;
  const bars = lines(shots);
  const track = el("div", { className: "track" }, ...shots.map(s => el("div", {}, el("img", { alt: "" }), el("span", {}, s.name))));
  const load = i => { const img = track.children[i].firstChild; if (!img.src) img.src = photoUrl(shots[i].id); return img; };
  const draw = () => {
    load(at);
    const old = track.querySelector(".on");
    track.querySelectorAll(".was").forEach(x => x.classList.remove("was"));
    if (old) { old.classList.remove("on"); old.classList.add("was"); }
    track.children[at].classList.add("on");
    fill(bars, at, moving && onScreen);
  };
  const tick = () => {
    clearTimeout(timer);
    if (!onScreen || !moving || shots.length < 2 || !card.isConnected) return;
    const next = (at + 1) % shots.length, img = load(next);
    timer = setTimeout(() => {
      if (!document.hidden && !$("view").open && img.complete) { at = next; draw(); }
      tick();
    }, SLIDE);
  };
  const open = el("button", { type: "button", className: "open", onclick: () => doubleClick() || openWork(w) }, el("div", { className: "ph" }, track, bars),
    el("div", { className: "about" }, el("h3", {}, w.title), el("p", {}, details(w)), w.note ? el("p", { className: "note" }, brief(w.note)) : null, el("b", {}, "View project")));
  const hold = shots.length > 1 ? holder(() => { moving = !moving; for (const c of $("grid").children) c.restart(); }) : null;
  const card = el("div", { className: "card" }, open, hold);
  const start = () => { if (hold) hold.show(moving); fill(bars, at, moving && onScreen); tick(); };
  card.onSeen = on => { if (on !== onScreen) { onScreen = on; start(); } };
  card.restart = start;
  draw(); start();
  return card;
}

// One project: a step for each stage that has photos, one photo on screen at a time
function openWork(w) {
  const shots = shotsOf(w);
  const steps = STAGES.filter(([key]) => shots.some(s => s.key === key));
  const reel = el("div", { className: "reel", tabIndex: 0 }, ...shots.map((s, i) =>
    el("div", {}, el("img", { src: photoUrl(s.id), loading: i > 1 ? "lazy" : "eager", alt: `${w.title}, ${s.name}, photo ${s.i + 1}`, onload() { this.parentNode.style.setProperty("--photo", `url("${this.src}")`); } }))));
  const bars = lines(shots), hold = holder(() => { playing = !playing; hold.show(playing); wait(SLIDE); });
  const film = el("div", { className: "film" }, reel, bars, shots.length > 1 ? hold : null);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let at = 0;
  // The next photo appears under a copy of the old one, which fades away. A finger can still swipe.
  const show = i => {
    if (!shots[i]) return;
    film.querySelectorAll(".old").forEach(x => x.remove());
    if (!calm && i !== at) {
      const old = el("div", { className: "reel old", ariaHidden: "true" }, reel.children[at].cloneNode(true));
      old.querySelector("img").alt = "";
      film.append(old);
      old.animate({ opacity: [1, 0] }, { duration: 700, easing: "ease", fill: "forwards" }).onfinish = () => old.remove();
    }
    reel.scrollTo({ left: i * reel.clientWidth, behavior: "instant" });
  };

  // Photos move on by themselves, and start again from the first after the last
  let timer, playing = shots.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = ms => { clearTimeout(timer); film.style.setProperty("--t", ms + "ms"); fill(bars, at, playing); if (playing) timer = setTimeout(slide, ms); };
  const slide = () => {
    if (!$("view").open || !reel.isConnected) return;
    const next = (at + 1) % shots.length, img = reel.children[next].firstChild;
    img.loading = "eager";
    if (document.hidden || !img.complete) return timer = setTimeout(slide, 300);
    show(next);
    wait(SLIDE + 700);
  };
  const hand = i => { show(i); wait(REST); };
  for (const e of ["pointerdown", "touchstart", "wheel"]) reel.addEventListener(e, () => wait(REST), { passive: true });
  hold.show(playing);
  const tabs = el("div", { className: "stages" }, ...steps.map(([key, name]) => el("button", { type: "button", onclick: () => hand(shots.findIndex(s => s.key === key)) }, name)));
  const where = el("p", { className: "where" });
  const prev = el("button", { className: "btn line", type: "button", onclick: () => hand(at - 1) }, "Previous");
  const next = el("button", { className: "btn line", type: "button", onclick: () => hand(at + 1) }, "Next");
  const mark = () => {
    const before = at;
    at = Math.max(0, Math.min(shots.length - 1, Math.round(reel.scrollLeft / (reel.clientWidth || 1))));
    if (at !== before) fill(bars, at, playing);
    const s = shots[at];
    steps.forEach(([key], i) => tabs.children[i].setAttribute("aria-current", key === s.key ? "step" : "false"));
    where.textContent = s.name + (s.n > 1 ? `, photo ${s.i + 1} of ${s.n}` : "");
    prev.disabled = !at; next.disabled = at === shots.length - 1;
  };
  reel.addEventListener("scroll", mark, { passive: true });
  const row = el("div", { className: "row" });
  if (shots.length > 1) row.append(prev, next);
  const shut = el("button", { className: "x", type: "button", onclick: () => $("view").close() }, "×");
  shut.setAttribute("aria-label", "Close");
  const top = el("div", { className: "bar" }, steps.length > 1 ? tabs : el("p", {}, w.title), shut); // stays at the top while the window is scrolled
  $("view").replaceChildren(top, film, el("div", { className: "cap" }, where, el("h3", {}, w.title), el("p", {}, details(w)), w.note ? el("p", {}, w.note) : null, row));
  $("view").onkeydown = e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); hand(at + (e.key === "ArrowRight" ? 1 : -1)); } };
  $("view").showModal();
  mark();
  wait(SLIDE);
}
$("view").addEventListener("click", e => e.target === $("view") && $("view").close());

async function loadSite() {
  const data = await api("GET", "site");
  site.contact = data.contact || {};
  site.works = data.works || [];
  drawContact();
  drawWorks();
}

// Enquiry form
$("chips").replaceChildren(...JOBS.map((j, i) => el("label", {}, el("input", { type: "checkbox", id: "job" + i, value: j }), el("span", {}, j))));
const fields = [...$("form").querySelectorAll("input:not([type=radio]),textarea")];
try {
  const old = JSON.parse(sessionStorage.getItem("enquiry3") || "{}");
  for (const f of fields) if (f.id in old) f.type === "checkbox" ? f.checked = old[f.id] : f.value = old[f.id];
} catch {}
const chips = [...$("chips").children];
const showAll = all => { chips.forEach((c, i) => c.hidden = !all && i >= FIRST); $("more").hidden = all; };
showAll(chips.slice(FIRST).some(c => c.firstChild.checked));
$("more").addEventListener("click", () => { showAll(true); chips[FIRST].firstChild.focus(); });
$("form").addEventListener("input", () => {
  try { sessionStorage.setItem("enquiry3", JSON.stringify(Object.fromEntries(fields.map(f => [f.id, f.type === "checkbox" ? f.checked : f.value])))); } catch {}
});
let formId = crypto.randomUUID();
$("form").addEventListener("submit", async e => {
  e.preventDefault();
  const picked = fields.filter(f => f.type === "checkbox" && f.checked).map(f => f.value).join(", ");
  const text = ["Hello MBSC Constructions,", picked && "Work needed: " + picked, "Name: " + $("name").value, byOf("f") === "email" ? "Email: " + $("email").value : "Phone: " + $("tel").value,
    $("place").value && "Site: " + $("place").value, $("note").value && "Details: " + $("note").value].filter(Boolean).join("\n");
  const by = byOf("f"), href = by === "email" ? mailLink(text) : waLink(text), out = $("out"), button = $("send"), say = (...x) => out.replaceChildren(el("h3", {}, "We have your request"), ...x);
  if (window.previewApi) return say(el("p", {}, "This is a trial copy, so nothing is sent."));
  button.disabled = true;
  // It is stored for the owner first, then the customer's WhatsApp or email opens with the same text
  try {
    await api("POST", "enquiry", { id: formId, kind: "form", name: $("name").value.trim(), phone: by === "email" ? "" : $("tel").value, email: by === "email" ? $("email").value : "", by, jobs: fields.filter(f => f.type === "checkbox" && f.checked).map(f => f.value), place: $("place").value, note: $("note").value });
    formId = crypto.randomUUID();
    const app = by === "email" ? "your email" : "WhatsApp";
    say(el("p", {}, href ? `Now ${app} opens with your details. Press send there, so our team sees them at once.` : `Thank you. Our team will ${by === "email" ? "write to " + $("email").value : "message you on WhatsApp at " + $("tel").value}.`),
      ...(href ? [el("a", { className: "btn", href }, "Open " + app)] : []));
    if (href) location.href = href;
  } catch (err) {
    if (err.field && $(err.field)) $(err.field).focus();
    const other = href || (mailbox() && mailLink(text));
    out.replaceChildren(el("p", {}, "Not sent. " + (err.status ? err.message : "Please check your internet connection and try again.")), ...(other && !err.field ? [el("a", { href: other }, href && by !== "email" ? "Or send it on WhatsApp" : "Or write to " + mailbox())] : []));
  }
  button.disabled = false;
});

// The owner area opens at #owner. Its code loads only then.
let ownerCode;
function route() {
  const owner = location.hash === "#owner";
  const was = !$("owner").hidden;
  $("top").hidden = owner;
  $("owner").hidden = !owner;
  $("float").hidden = owner;
  if (owner) {
    ownerCode = ownerCode || new Promise((ok, no) => document.body.append(el("script", { src: "owner.js", onload: ok, onerror: no })));
    ownerCode.then(() => openOwner());
    scrollTo(0, 0);
  } else if (was && location.hash.length > 1) { const to = $(location.hash.slice(1)); if (to) to.scrollIntoView(); }
}
addEventListener("hashchange", route);
loadSite().catch(() => {}).then(route);

const pan = document.querySelector(".pan");
pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) * .55;
// On a small screen only a part of the drawing fits, so it slowly moves to show the whole site, until someone touches it
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let seen = false, last = 0, dir = -1, at = pan.scrollLeft, still = performance.now() + (document.documentElement.classList.contains("opening") ? 7500 : 2500), frame;
  const go = now => {
    const most = pan.scrollWidth - pan.clientWidth, step = Math.min(50, now - last);
    last = now;
    if (most > 8 && now > still) {
      at = Math.max(0, Math.min(most, at + dir * step * .03));
      pan.scrollLeft = at;
      if (at === 0 || at === most) { dir = -dir; still = now + 2200; }
    }
    frame = requestAnimationFrame(go);
  };
  const watch = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); if (e.isIntersecting) { last = performance.now(); at = pan.scrollLeft; frame = requestAnimationFrame(go); } });
  watch.observe(pan);
  for (const e of ["pointerdown", "touchstart", "wheel", "focusin"]) pan.addEventListener(e, () => { watch.disconnect(); cancelAnimationFrame(frame); }, { passive: true, once: true });
}

// The menu on small screens
{
  const menu = $("menu"), nav = $("nav");
  const open = on => { nav.classList.toggle("open", on); menu.setAttribute("aria-expanded", on); };
  menu.onclick = () => open(!nav.classList.contains("open"));
  document.addEventListener("click", e => { if (!menu.contains(e.target) && (!nav.contains(e.target) || e.target.closest("a"))) open(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { open(false); menu.focus(); } });
}

// On small screens each service is one line that opens when it is tapped
{
  const small = matchMedia("(max-width: 960px)"), jobs = [...document.querySelectorAll(".job")];
  const set = (job, on) => { job.classList.toggle("shown", on); const b = job.querySelector("button"); if (b) b.setAttribute("aria-expanded", on); };
  const arrange = () => jobs.forEach(job => {
    const h = job.querySelector("h3"), b = h.querySelector("button");
    job.classList.toggle("fold", small.matches);
    if (small.matches && !b) { const button = el("button", { type: "button", onclick: () => set(job, !job.classList.contains("shown")) }, h.textContent); h.replaceChildren(button); set(job, false); }
    else if (!small.matches && b) h.textContent = b.textContent;
  });
  const show = () => { const job = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (job && job.matches(".fold")) set(job, true); };
  arrange(); show();
  small.addEventListener("change", arrange);
  addEventListener("hashchange", show);
}

// The services ribbon: a click goes straight to that part, and the part on screen is marked
{
  const bar = document.querySelector(".jump"), links = [...bar.children];
  const parts = links.map(a => document.querySelector(a.hash));
  const mark = () => {
    bar.style.setProperty("--read", Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
    const line = innerHeight * .4;
    const now = parts.findIndex(s => { const r = s.getBoundingClientRect(); return r.top <= line && r.bottom > line; });
    links.forEach((a, i) => {
      if ((i === now) === a.hasAttribute("aria-current")) return;
      a.toggleAttribute("aria-current", i === now);
      if (i !== now) return;
      a.setAttribute("aria-current", "true");
      bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: "instant" });
    });
  };
  links.forEach((a, i) => a.onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    history.replaceState(null, "", a.hash);
    parts[i].scrollIntoView({ behavior: "instant" });
  });
  addEventListener("scroll", mark, { passive: true });
  addEventListener("resize", mark);
  mark();
}

// The form beside the drawing and the one in the window that opens by itself. The request is stored, and the owner reads it in the owner area.
let asked = false; // someone already sent a request
function leadForm(form, p) {
  const out = $(p + "-out"), f = k => $(p + "-" + k), label = f("send").textContent;
  // "Add more details" carries on in the full form, with what is already written
  if (f("more")) f("more").onclick = () => {
    for (const [from, to] of [["name", "name"], ["tel", "tel"], ["email", "email"], ["place", "place"]]) if (f(from).value) $(to).value = f(from).value;
    const box = fields.find(x => x.type === "checkbox" && x.value === f("job").value);
    if (box) { box.checked = true; if (box.parentNode.hidden) showAll(true); }
    const same = $("f-by").hidden ? null : $("f-by").querySelector(`[value=${byOf(p)}]`);
    if (same) { same.checked = true; askBy("f"); }
    $("form").dispatchEvent(new Event("input"));
    $("form").scrollIntoView();
    $("note").focus({ preventScroll: true });
  };
  f("job").append(el("option", { value: "" }, "Help me choose"), ...JOBS.map(j => el("option", { value: j }, j)));
  let id = crypto.randomUUID(); // the same for every try of one request, so it is stored once
  const mistake = (input, text) => {
    const last = $(input.id + "-wrong");
    if (last) last.remove();
    input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby");
    if (!text) return;
    input.after(el("span", { id: input.id + "-wrong", className: "wrong" }, text));
    input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", input.id + "-wrong");
  };
  form.addEventListener("input", e => mistake(e.target));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const by = byOf(p), v = k => f(k) && !f(k).disabled ? f(k).value.trim() : "";
    const checks = [["name", v("name").length < 2, "Please write your name."], ["tel", by === "whatsapp" && !/^\d{10,15}$/.test(v("tel").replace(/[\s()+.-]/g, "")), "Please write 10 digits."], ["place", !v("place"), "Please write the area."],
      ["email", by === "email" && (!v("email") || !f("email").validity.valid), "Please write your email."], ["yes", !(f("yes") || {}).checked, "Please tick this so we can contact you."]].filter(([k]) => f(k));
    checks.forEach(([k, bad, text]) => mistake(f(k), bad && text));
    const wrong = checks.find(c => c[1]);
    if (wrong) return f(wrong[0]).focus();
    const button = f("send");
    button.disabled = true; button.textContent = "Sending";
    try {
      const line = (name, text) => text && `${name}: ${text}`;
      const href = (by === "email" ? mailLink : waLink)(["Hello MBSC Constructions, I have an enquiry.", "", line("Name", v("name")), line("Phone", v("tel")), line("Work", v("job")), line("Site", v("place")), line("Email", v("email")), line("Message", v("note"))].filter((x, i) => x || i === 1).join("\n")), app = by === "email" ? "your email" : "WhatsApp";
      await api("POST", "enquiry", { id, name: v("name"), phone: v("tel"), jobs: [v("job")].filter(Boolean), place: v("place"), email: v("email"), by, note: v("note"), kind: p === "p" ? "window" : "callback", website: v("website") });
      id = crypto.randomUUID();
      out.replaceChildren(...[el("h3", {}, "We have your request"), el("p", {}, `Thank you, ${v("name")}. Our team will ${by === "email" ? "write to " + v("email") : "message you on WhatsApp at " + v("tel")}.`),
        href ? el("p", {}, `Now ${app} opens with your details. Press send there, so our team sees them at once.`) : null,
        href ? el("a", { className: "btn", href, target: by === "email" ? "" : "_blank", rel: "noopener" }, "Open " + app) : null,
        el("button", { type: "button", className: "more", onclick() { form.classList.remove("sent"); out.replaceChildren(); f("name").focus(); } }, "Send another request")].filter(Boolean));
      for (const k of ["name", "tel", "job", "place", "email", "note"]) if (f(k)) f(k).value = "";
      if (f("yes")) f("yes").checked = false;
      asked = true;
      form.classList.add("sent");
      // The form is now shorter: once the page has settled, keep the thanks in view
      const keep = () => {
        const r = out.getBoundingClientRect();
        if (r.top < 80 || r.bottom > innerHeight - 80) form.scrollIntoView({ block: "center", behavior: "instant" });
      };
      requestAnimationFrame(() => requestAnimationFrame(keep));
      setTimeout(keep, 350); // again, if the page was still moving
      // The request is stored by now. WhatsApp or email opens beside the page, or in its place where a browser blocks that.
      if (href && !window.previewApi && (by === "email" || !window.open(href, "_blank"))) location.href = href;
    } catch (err) {
      const mail = mailbox();
      if (err.field) { mistake(f(err.field), err.message); f(err.field).focus(); out.replaceChildren(); }
      else out.replaceChildren(el("p", {}, "Not sent. " + (err.status ? err.message : "Please check your internet connection and try again.")), mail ? el("a", { href: "mailto:" + mail }, "Or write to " + mail) : "");
    }
    button.disabled = false; button.textContent = label;
  });
}
leadForm($("quote"), "q");
leadForm($("popform"), "p");

// The enquiry window opens once each time the page is loaded, after 10 seconds. It never interrupts someone who is busy with a form or a project.
{
  const WAIT = 10, pop = $("pop");
  let seconds = document.documentElement.classList.contains("opening") ? -4 : 0; // the opening is not counted
  const busy = () => $("view").open || $("nav").classList.contains("open") || location.hash === "#owner" || (document.activeElement && document.activeElement.matches("input,textarea,select"));
  const writing = () => asked || [...document.querySelectorAll("#quote input:not([type=radio]),#form :is([type=tel],[type=email]),#form textarea,#name")].some(x => x.value);
  const clock = setInterval(() => {
    if (writing()) return clearInterval(clock);
    if (document.hidden || busy() || ++seconds < WAIT) return;
    clearInterval(clock);
    pop.showModal();
  }, 1000);
  $("p-shut").onclick = () => pop.close();
  pop.addEventListener("click", e => e.target === pop && pop.close());
}
