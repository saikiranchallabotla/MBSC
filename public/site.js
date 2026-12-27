// Public side of the website: projects, services, company details and the enquiry form.
const $ = id => document.getElementById(id);
// The same six groups and 27 services as in index.html
const GROUPS = {
  "Architecture and planning": ["Architectural layouts", "3D house designs", "Permissions and soil testing"],
  "Construction": ["Building construction", "Civil works", "Steel works", "Roads and paving"],
  "Demolition and earthwork": ["Dismantling", "JCB works", "Earthwork", "Tipper hire"],
  "Renovation and repairs": ["Waterproofing", "Wall cutting", "Saw cutting", "Core cutting", "Chipping", "Strengthening", "Rebar fixing"],
  "Interiors and finishing": ["Interior design", "Tiles and granite", "Windows and doors"],
  "Electrical and utilities": ["Internal electrical", "Plumbing", "Solar and AC", "CCTV and fire safety", "Sumps and septic tanks", "Borewells and gardens"]
};
const JOBS = Object.values(GROUPS).flat();
// What the enquiry form asks about each kind of work
const QUESTIONS = {
  "Waterproofing": "Where is the leak, and how big is the affected area?",
  "Architecture and planning": "Plot size, number of floors, and what drawings you need",
  "Construction": "Plot size, number of floors, and when you want to start",
  "Demolition and earthwork": "What has to be removed or dug, and can a machine reach it?",
  "Renovation and repairs": "What has to be repaired or cut, and how big is the area?",
  "Interiors and finishing": "Which rooms, and is it a new or an old building?",
  "Electrical and utilities": "What do you need, and is the building new or already in use?"
};
// Every project is shown in this order. A project without stages counts as finished photos only.
const SLIDE = 2500; // time on each photo after "Play photos"
const STAGES = [["before", "Before"], ["planning", "Planning"], ["execution", "Execution"], ["final", "Final"]];
const stagesOf = w => Object.fromEntries(STAGES.map(([key]) => [key, [...(w.stages ? w.stages[key] || [] : key === "final" ? w.photos || [] : [])]]));
const coverOf = w => { const s = stagesOf(w); return (s.final[0] || s.execution[0] || s.planning[0] || s.before[0]); };
const site = { contact: {}, company: {}, works: [] };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
const photoUrl = id => window.previewPhoto ? window.previewPhoto(id) : "/api/photo/" + id;

// el("a", {href}, child, child): text is always added as text, never as HTML
function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.filter(k => k != null && k !== ""));
  return node;
}
const tenDigits = s => String(s || "").replace(/\D/g, "").slice(-10);
const whatsapp = () => tenDigits(site.contact.whatsapp || site.contact.phone);

function drawContact() {
  const { phone, email, address, hours, map } = site.contact, wa = whatsapp(), quick = $("quick"), tel = "tel:+91" + tenDigits(phone);
  const way = address && (map || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("MBSC Constructions, " + address));
  const rows = () => [["Phone", phone, tel], ["WhatsApp", wa, "https://wa.me/91" + wa], ["Email", email, "mailto:" + email], ["Office", address, "", way], ["Open", hours], ["We work in", site.company.areas]]
    .filter(r => r[1]).flatMap(([label, text, href, map]) => [el("dt", {}, label), el("dd", {}, href ? el("a", { href }, text) : text, map ? el("a", { href: map, className: "way", target: "_blank", rel: "noopener" }, "Get directions") : null)]);
  $("info").replaceChildren(...rows());
  $("footinfo").replaceChildren(...rows());
  $("headtel").hidden = !phone;
  if (phone) Object.assign($("headtel"), { href: tel, textContent: phone });
  // Call and WhatsApp bar on phones. It appears when the owner adds a number.
  quick.replaceChildren();
  if (phone) quick.append(el("a", { className: "btn", href: tel }, "Call"));
  if (wa) quick.append(el("a", { className: "btn line", href: "https://wa.me/91" + wa }, "WhatsApp"));
  quick.hidden = !quick.children.length;
  document.body.classList.toggle("quick", !quick.hidden);
}

// ---- Projects ----
const FIRST = 2; // projects shown before "See all projects"
let shown = "All", opened = false;
const details = w => [w.place, w.area, w.year].filter(Boolean).join(" · ");
const shotsOf = w => STAGES.flatMap(([key, name]) => stagesOf(w)[key].map((id, i, all) => ({ id, key, name, i, n: all.length })));

// Each project has its own address, so it can be shared
const projectName = w => [w.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60), w.id.slice(0, 8)].filter(Boolean).join("-");
const projectUrl = w => window.previewApi ? "#project-" + w.id.slice(0, 8) : "/projects/" + projectName(w);
const homeUrl = hash => (window.previewApi ? location.pathname : "/") + hash;
const urlProject = () => {
  const id = window.previewApi ? /^#project-(.+)$/.exec(location.hash)?.[1] : /^\/projects\/.*?([^-]+)$/.exec(location.pathname)?.[1];
  return id && site.works.find(w => w.id.slice(0, 8) === id);
};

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
  // The server puts the main project first
  const list = opened ? site.works.filter(w => shown === "All" || w.type === shown) : site.works.slice(0, FIRST);
  $("all-work").hidden = site.works.length <= FIRST;
  $("all-work").textContent = opened ? "Show fewer projects" : `See all ${site.works.length} projects`;
  $("all-work").setAttribute("aria-expanded", opened);
  $("grid").className = list.length === 1 ? "one" : "";
  $("grid").replaceChildren(...list.map(projectCard));
  // The villa on the first screen opens its own project
  const top = $("hero-project"), w = site.works.find(x => x.id === top.dataset.project);
  if (w) Object.assign(top, { textContent: w.title, href: projectUrl(w), onclick: byLink(() => openWork(w)) });
}
$("all-work").onclick = () => { opened = !opened; drawWorks(); if (!opened) $("work").scrollIntoView(); };

const byLink = open => e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(); };
function projectCard(w) {
  const s = stagesOf(w), cover = shotsOf(w).find(x => x.id === coverOf(w));
  const pic = el("div", { className: "ph" }, el("img", { src: photoUrl(cover.id), alt: `${w.title}, ${cover.name.toLowerCase()}`, loading: "lazy", width: 1200, height: 800 }));
  const link = el("a", { href: projectUrl(w), onclick: byLink(() => openWork(w)) }, w.title);
  // Each stage opens the project at its first photo
  const parts = STAGES.filter(([key]) => s[key].length).map(([key, name]) => {
    const b = el("button", { type: "button", onclick: () => openWork(w, true, key) }, el("span", {}, name), el("small", {}, String(s[key].length)));
    b.setAttribute("aria-label", `${name}, ${s[key].length} ${s[key].length > 1 ? "photos" : "photo"} of ${w.title}`);
    return b;
  });
  const card = el("article", { className: "project" }, pic, el("div", { className: "about-it" }, el("h3", {}, link), el("p", {}, w.summary || w.type), el("p", {}, details(w)), el("div", { className: "parts" }, ...parts)));
  card.dataset.id = w.id;
  return card;
}

// One project: all photos by stage, then the facts. The buttons stay in view.
let pushed = false;
function openWork(w, push = true, stage) {
  const shots = shotsOf(w), steps = STAGES.filter(([key]) => shots.some(s => s.key === key));
  const reel = el("div", { className: "reel", tabIndex: 0 }, ...shots.map((s, i) =>
    el("img", { src: photoUrl(s.id), loading: i > 1 ? "lazy" : "eager", alt: `${w.title}, ${s.name.toLowerCase()}, photo ${s.i + 1}` })));
  reel.setAttribute("role", "group"); reel.setAttribute("aria-label", "Project photos");
  let at = 0, timer, playing = false;
  const show = (i, behavior = calm ? "instant" : "smooth") => { if (shots[i]) reel.scrollTo({ left: i * reel.clientWidth, behavior }); };
  const hand = i => { stop(); show(i); };
  const button = (text, props) => el("button", { type: "button", ...props }, text);

  const slide = () => {
    clearTimeout(timer);
    if (!playing || !$("view").open || !reel.isConnected) return;
    timer = setTimeout(() => { if (!document.hidden) { const next = (at + 1) % shots.length; reel.children[next].loading = "eager"; show(next, next && !calm ? "smooth" : "instant"); } slide(); }, SLIDE);
  };
  const play = button("Play photos", { className: "btn line", onclick() { playing = !playing; play.textContent = playing ? "Pause photos" : "Play photos"; slide(); } });
  const stop = () => { playing = false; play.textContent = "Play photos"; clearTimeout(timer); };
  for (const e of ["pointerdown", "touchstart"]) reel.addEventListener(e, stop, { passive: true });

  const tabs = el("div", { className: "stages" }, ...steps.map(([key, name]) => button(name, { onclick: () => hand(shots.findIndex(s => s.key === key)) })));
  const count = el("p", { className: "count" }), what = el("p", { className: "what" });
  count.setAttribute("aria-live", "polite");
  const arrow = (d, name, cls) => { const b = button("", { className: "arrow " + cls, onclick: () => hand(at + d) }); b.setAttribute("aria-label", name); return b; };
  const prev = arrow(-1, "Previous photo", "prev"), next = arrow(1, "Next photo", "next");
  const thumbs = el("div", { className: "gthumbs" }, ...shots.map((s, i) => { const b = button("", { onclick: () => hand(i) }); b.setAttribute("aria-label", `${s.name}, photo ${s.i + 1}`); b.append(el("img", { src: photoUrl(s.id), alt: "", loading: "lazy" })); return b; }));
  const mark = () => {
    at = Math.max(0, Math.min(shots.length - 1, Math.round(reel.scrollLeft / (reel.clientWidth || 1))));
    const s = shots[at];
    steps.forEach(([key], i) => tabs.children[i].setAttribute("aria-current", key === s.key ? "step" : "false"));
    [...thumbs.children].forEach((b, i) => b.setAttribute("aria-current", i === at));
    const t = thumbs.children[at];
    thumbs.scrollTo({ left: t.offsetLeft - (thumbs.clientWidth - t.offsetWidth) / 2, behavior: "instant" });
    const text = `Photo ${at + 1} of ${shots.length}`;
    if (count.textContent !== text) count.textContent = text;
    what.textContent = s.key === "planning" ? "Planning: a design image, not a photo of the finished work" : s.name;
    prev.disabled = !at; next.disabled = at === shots.length - 1;
  };
  reel.addEventListener("scroll", mark, { passive: true });
  new ResizeObserver(() => show(at, "instant")).observe(reel);

  const facts = [["Type of work", w.type], ["Place", w.place], ["Area", w.area], ["Year", w.year], ["Time taken", w.duration], ["Status", w.status]].filter(f => f[1]);
  const story = [["What the client needed", w.needs], ["Our work", w.scope], ["The challenge", w.challenge], ["What we did", w.solution], ["The result", w.result]].filter(f => f[1]);
  const title = el("h2", { id: "view-title" }, w.title);
  $("view").replaceChildren(
    el("div", { className: "gbar" }, steps.length > 1 ? tabs : el("span", {}), count, button("Close", { className: "btn", onclick: () => $("view").close() })),
    el("div", { className: "gbody" },
      el("div", { className: "gleft" }, el("div", { className: "stagepic" }, reel, ...(shots.length > 1 ? [prev, next] : [])), what, shots.length > 1 ? thumbs : null),
      el("div", { className: "gtext" }, title, el("dl", {}, ...facts.flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)])),
        ...String(w.note || "").split(/\n+/).filter(Boolean).map(p => el("p", {}, p)),
        ...story.flatMap(([k, v]) => [el("h3", {}, k), el("p", {}, v)]), w.quote ? el("blockquote", {}, w.quote) : null,
        el("div", { className: "row" }, button("Discuss a similar project", { className: "btn", onclick() {
          history.replaceState(null, "", homeUrl("#contact")); pushed = false;
          $("view").close();
          ask({ project: w.title, job: w.type });
        } }), shots.length > 1 ? play : null))));
  $("view").onkeydown = e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); hand(at + (e.key === "ArrowRight" ? 1 : -1)); } };
  if (push) { history.pushState(null, "", projectUrl(w)); pushed = true; }
  document.title = w.title + " | MBSC Constructions";
  $("view").showModal();
  $("view").scrollTop = 0;
  if (stage) show(shots.findIndex(s => s.key === stage), "instant");
  mark();
}
const TITLE = "MBSC Constructions | Building contractor in Hyderabad";
$("view").addEventListener("close", () => {
  document.title = TITLE;
  const w = urlProject();
  if (!w) return;
  if (pushed) history.back();
  else { // opened from a shared link: return to the projects
    history.replaceState(null, "", homeUrl("#work"));
    if (site.works.indexOf(w) >= FIRST) { opened = true; drawWorks(); }
    $("work").scrollIntoView({ behavior: "instant" });
    document.querySelector(`[data-id="${CSS.escape(w.id)}"] a`)?.focus({ preventScroll: true });
  }
  pushed = false;
});
const followUrl = () => { const w = urlProject(); if (w && !$("view").open) { pushed = false; openWork(w, false); } else if (!w && $("view").open) $("view").close(); };
addEventListener("popstate", followUrl);

// ---- Company details: each part appears only when the owner has filled it in ----
function drawCompany() {
  const c = site.company, part = (id, list, make) => { $(id).hidden = !list?.length; $(id).replaceChildren(...(list?.length ? [make(list)] : [])); };
  const inside = (title, ...kids) => el("div", { className: "in" }, el("h2", {}, title), ...kids);
  if (c.about) $("about-text").textContent = c.about;
  part("figures", c.figures, l => el("dl", { className: "in" }, ...l.map(f => el("div", {}, el("dd", {}, f.value), el("dt", {}, f.label)))));
  part("team", c.team, l => el("div", {}, el("h3", {}, "The people you will work with"), el("ul", { className: "people" }, ...l.map(m => el("li", {}, m.photo ? el("img", { src: photoUrl(m.photo), alt: "", loading: "lazy", width: 200, height: 200 }) : null, el("h4", {}, m.name), el("p", {}, m.role))))));
  part("reviews", c.reviews, l => inside("What clients say", el("ul", {}, ...l.map(r => el("li", {}, el("blockquote", {}, r.text), el("p", {}, r.name), r.link ? el("a", { href: r.link, target: "_blank", rel: "noopener" }, "See the original review") : null)))));
  part("faqs", c.faqs, l => inside("Common questions", ...l.map(f => el("details", {}, el("summary", {}, f.q), el("p", {}, f.a)))));
  drawCalculator();
}

// Cost calculator. It needs the owner's own rates, and what they include.
const rupees = n => "₹" + Math.round(n).toLocaleString("en-IN");
function drawCalculator() {
  const { rates = [], includes, excludes } = site.company, box = $("calculator");
  box.hidden = !rates.length || !includes;
  if (box.hidden) return box.replaceChildren();
  const pick = (id, list) => el("select", { id }, ...[...new Set(list)].map(x => el("option", {}, x)));
  const type = pick("calc-type", rates.map(r => r.type)), finish = pick("calc-finish", rates.map(r => r.finish));
  const place = el("input", { id: "calc-place", placeholder: "Area and town" }), floors = el("input", { id: "calc-floors", type: "number", min: 1, max: 60, value: 1 }), area = el("input", { id: "calc-area", type: "number", min: 100, max: 1e6, inputMode: "numeric" });
  const out = el("div", { className: "result" }); out.setAttribute("role", "status");
  let summary = "";
  const f = (label, input, help) => el("label", { className: "f" }, label, input, help ? el("small", {}, help) : null);
  const work = () => {
    const kinds = rates.filter(r => r.type === type.value), r = kinds.find(r => r.finish === finish.value), n = +area.value;
    [...finish.options].forEach(o => o.disabled = !kinds.some(k => k.finish === o.value));
    summary = "";
    if (!r) return out.replaceChildren(el("p", {}, "We have no rate for this finish yet. Please choose another one."));
    if (!(n >= 100)) return out.replaceChildren(el("p", {}, "Fill in the total built-up area to see an approximate cost."));
    const range = `${rupees(n * r.low)} to ${rupees(n * r.high)}`;
    summary = `Calculator: ${type.value}, ${finish.value} finish, ${n} sq ft built-up area in total, ${floors.value || 1} floor(s). Approximate cost ${range}.`;
    const wa = whatsapp();
    out.replaceChildren(el("p", {}, "Approximate cost"), el("strong", {}, range), el("p", {}, `At ${rupees(r.low)} to ${rupees(r.high)} for each sq ft. This is not a quotation. The real cost depends on the site and the drawings.`),
      el("div", { className: "row" }, el("button", { type: "button", className: "btn", onclick: () => ask({ job: JOBS.includes(type.value) ? type.value : "Construction", note: summary, place: place.value }) }, "Get a detailed estimate"),
        wa ? el("a", { className: "btn line", href: `https://wa.me/91${wa}?text=${encodeURIComponent(summary)}` }, "Discuss on WhatsApp") : null));
  };
  const form = el("form", { onsubmit: e => e.preventDefault(), oninput: work }, f("Where is the site?", place), f("Type of building", type), f("Finish", finish), f("Number of floors", floors), f("Total built-up area, in sq ft", area, "All floors added together, not the plot size."));
  box.replaceChildren(el("div", { className: "in" }, el("div", {}, el("h2", {}, "Work out an approximate cost"), el("h3", {}, "The rate includes"), el("p", {}, includes), ...(excludes ? [el("h3", {}, "Not included"), el("p", {}, excludes)] : [])), el("div", { className: "sheet" }, form, out)));
  work();
}

async function loadSite() {
  const data = await api("GET", "site");
  Object.assign(site, { contact: data.contact || {}, company: data.company || {}, works: data.works || [] });
  drawContact();
  drawWorks();
  drawCompany();
}

// ---- Enquiry form ----
const groupOf = job => Object.keys(GROUPS).find(g => g === job || GROUPS[g].includes(job));
const jobOptions = () => Object.entries(GROUPS).map(([g, jobs]) => el("optgroup", { label: g }, el("option", { value: g }, g + ", not sure which"), ...jobs.map(j => el("option", {}, j))));
const picks = () => [...$("jobs").querySelectorAll("select")];
const TEXTS = ["name", "tel", "place", "note", "project"];
function addJob(value = "") {
  const n = picks().length, id = "job" + n;
  const sel = el("select", { id, onchange: tidy }, el("option", { value: "" }, n ? "Choose a service" : "Help me choose"),
    ...jobOptions());
  sel.value = value;
  const row = el("div", { className: "jobrow" }, el("label", { className: "f" }, n ? "Another service" : "Which service do you need?", sel),
    n ? el("button", { type: "button", className: "more", onclick() { row.remove(); tidy(); $("add-job").focus(); } }, "Remove") : null);
  $("add-job").before(row);
  tidy();
  return sel;
}
function tidy() {
  const first = picks()[0]?.value, chosen = picks().map(s => s.value).filter(Boolean);
  $("add-job").hidden = !first || picks().length >= 5 || picks().some(s => !s.value);
  $("note").placeholder = QUESTIONS[first] || QUESTIONS[groupOf(first)] || "Tell us what you want to build or repair";
  $("project-row").hidden = !$("project").value && document.activeElement !== $("project");
  $("visit-note").hidden = !$("kind-visit").checked;
  try { sessionStorage.setItem("enquiry4", JSON.stringify({ jobs: chosen, visit: $("kind-visit").checked, ...Object.fromEntries(TEXTS.map(k => [k, $(k).value])) })); } catch {}
}
function setJobs(list) { picks().forEach(s => s.closest(".jobrow").remove()); (list.length ? list : [""]).forEach(addJob); }
$("jobs").append(el("button", { type: "button", id: "add-job", className: "more", onclick: () => addJob().focus() }, "Add another service"));
let old = {};
try { old = JSON.parse(sessionStorage.getItem("enquiry4") || "{}"); } catch {}
TEXTS.forEach(k => { if (old[k]) $(k).value = old[k]; });
$("kind-visit").checked = !!old.visit;
setJobs(old.jobs || []);
$("form").addEventListener("input", e => { mistake(e.target); tidy(); });

// Opens the form with the service or project already filled in. Everything can still be changed.
function ask({ job, project, note, place }) {
  if (job) { const now = picks().map(s => s.value).filter(Boolean); setJobs(now.includes(job) ? now : now.length > 1 ? [...now, job].slice(-5) : [job]); }
  if (project) $("project").value = project;
  if (place) $("place").value = place;
  if (note) $("note").value = [$("note").value.replace(/Calculator: .*/, "").trim(), note].filter(Boolean).join("\n");
  $("out").replaceChildren();
  tidy();
  $("contact").scrollIntoView({ behavior: "instant" });
  $("name").focus({ preventScroll: true });
}
document.addEventListener("click", e => {
  const a = e.target.closest("a[data-job]");
  if (a) { e.preventDefault(); history.replaceState(null, "", homeUrl("#quote")); choose(null); $("q-job").value = a.dataset.job; toQuote(); }
});

// Shows what is wrong next to the field itself
function mistake(input, text) {
  const id = input.id + "-wrong", had = $(id);
  if (had) had.remove();
  input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby");
  if (!text) return;
  input.after(el("span", { id, className: "wrong" }, text));
  input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", id);
}
// Checks and sends an enquiry. at: what the field ids start with. Every try of one enquiry has the same id, so it is stored once.
const askIds = {};
async function send(at, more, done) {
  const out = $(at + "out"), button = $(at + "send"), label = button.textContent, f = k => $(at + k), v = k => f(k).value.trim();
  const say = (...kids) => out.replaceChildren(...kids);
  const checks = [["name", v("name").length < 2, "Please write your name."], ["tel", !/^\d{10,15}$/.test(v("tel").replace(/[\s()+.-]/g, "")), "Please write a phone number with at least 10 digits."], ["place", !v("place"), "Please write the area where the work is."]];
  checks.forEach(([id, bad, text]) => mistake(f(id), bad && text));
  const wrong = checks.find(c => c[1]);
  if (wrong) return f(wrong[0]).focus();
  const body = { id: askIds[at] ||= crypto.randomUUID(), kind: "callback", name: v("name"), phone: v("tel"), place: v("place"), project: "", note: "", website: f("website").value, ...more }, visit = body.kind === "visit";
  const text = ["Hello MBSC Constructions,", visit ? "Please visit my site." : "Please call me back.", body.jobs.length && "Work needed: " + body.jobs.join(", "), "Name: " + body.name, "Phone: " + body.phone, "Site: " + body.place, body.project && "Similar to: " + body.project, body.note && "Details: " + body.note].filter(Boolean).join("\n");
  const mail = site.contact.email, wa = whatsapp();
  const other = () => el("div", { className: "row" }, wa ? el("a", { className: "btn line", href: `https://wa.me/91${wa}?text=${encodeURIComponent(text)}` }, "Send on WhatsApp") : null,
    mail ? el("a", { className: "btn line", href: `mailto:${mail}?subject=${encodeURIComponent("Work enquiry")}&body=${encodeURIComponent(text)}` }, "Send by email") : null);
  button.disabled = true; button.textContent = "Sending";
  try {
    await api("POST", "enquiry", body);
    delete askIds[at];
    say(el("h3", {}, window.previewApi ? "This is a trial, so nothing was sent" : "We have your request"), el("p", {}, `Thank you, ${body.name}. ` + (visit ? `Our team will call you on ${body.phone} to fix a day for the visit.` : `Our team will call you on ${body.phone} about the work.`)),
      el("p", {}, "Want to send us photos or drawings too?"), other());
    done();
  } catch (err) {
    if (err.field && f(err.field)) { mistake(f(err.field), err.message); f(err.field).focus(); say(); }
    else { say(el("h3", {}, "Your request was not sent"), el("p", {}, (err.status ? err.message : "Please check your internet connection and try again.") + " What you wrote is still here. You can also send it this way:"), other()); out.scrollIntoView({ block: "nearest" }); }
  }
  button.disabled = false; button.textContent = label;
}
$("form").addEventListener("submit", e => {
  e.preventDefault();
  send("", { kind: $("kind-visit").checked ? "visit" : "callback", jobs: picks().map(s => s.value).filter(Boolean), project: $("project").value.trim(), note: $("note").value.trim() },
    () => { TEXTS.forEach(k => $(k).value = ""); setJobs([]); });
});

// The short form on the first screen
$("q-job").append(el("option", { value: "" }, "Help me choose"), ...jobOptions());
const toQuote = () => { $("quote").classList.remove("sent"); $("q-out").replaceChildren(); (wide.matches ? $("services") : $("quote")).scrollIntoView({ behavior: "instant" }); $("q-name").focus({ preventScroll: true }); };
$("quote").addEventListener("input", e => mistake(e.target));
$("quote").addEventListener("submit", e => {
  e.preventDefault();
  send("q-", { jobs: [$("q-job").value].filter(Boolean) }, () => {
    for (const k of ["name", "tel", "place", "job"]) $("q-" + k).value = "";
    $("quote").classList.add("sent");
    $("q-out").append(el("button", { type: "button", className: "more", onclick: toQuote }, "Send another request"));
  });
});
// Carries what is already written to the full form
$("q-more").onclick = e => {
  e.preventDefault();
  for (const k of ["name", "tel"]) if ($("q-" + k).value) $(k).value = $("q-" + k).value;
  history.replaceState(null, "", homeUrl("#contact"));
  ask({ job: $("q-job").value, place: $("q-place").value });
};
document.addEventListener("click", e => {
  const a = e.target.closest('a[href="#quote"], a[href="#services"]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  history.replaceState(null, "", homeUrl(a.hash));
  if (a.hash === "#quote") { choose(null); toQuote(); } else goTo("#s-build");
});

// ---- Menu on phones ----
const menu = open => { document.body.classList.toggle("menu", open); $("burger").setAttribute("aria-expanded", open); $("burger").textContent = open ? "Close" : "Menu"; };
$("burger").onclick = () => menu(!document.body.classList.contains("menu"));
$("menu").addEventListener("click", e => e.target.closest("a") && menu(false));
addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("menu")) { menu(false); $("burger").focus(); } });

// The owner area opens at #owner. Its code loads only then.
let ownerCode;
function route() {
  const owner = location.hash === "#owner";
  const was = !$("owner").hidden;
  $("top").hidden = owner;
  $("owner").hidden = !owner;
  document.body.classList.toggle("managing", owner);
  if (owner) {
    ownerCode ||= new Promise((ok, no) => document.body.append(el("script", { src: "owner.js", onload: ok, onerror: no })));
    ownerCode.then(() => openOwner());
    scrollTo(0, 0);
  } else if (was && location.hash.length > 1) goTo(location.hash);
}
addEventListener("hashchange", route);
loadSite().catch(() => drawWorks()).then(() => {
  route();
  followUrl();
  // The projects appear after the page has moved to the linked part, so go there once more
  if (location.hash.length > 1 && !$("view").open && !scrolled) goTo(location.hash, { behavior: "instant" });
});
let scrolled = false;
for (const e of ["wheel", "touchmove", "keydown"]) addEventListener(e, () => scrolled = true, { passive: true, once: true });

// Services: the drawing is the menu. Choosing a part moves the picture there and shows its services.
// Each view is a place in the drawing: x, y, width, height
const VIEWS = { "s-plan": [-1260, 100, 680, 550], "s-build": [540, 190, 510, 460], "s-clear": [40, 360, 500, 290], "s-repair": [2960, 135, 728, 505], "s-finish": [570, 435, 400, 190], "s-services": [5280, 240, 560, 400] };
const explorer = document.querySelector(".site"), stage = document.querySelector(".scene"), titleBox = document.querySelector(".title"), wide = matchMedia("(min-width:901px)");
let part = null, camera = null, moving;
explorer.classList.add("live");
function lookAt(now) {
  const W = stage.clientWidth, H = stage.clientHeight;
  if (!W) return;
  const small = !wide.matches, [x, y, w, h] = part ? VIEWS[part] : small && W < 700 ? [520, 175, 570, 560] : [30, small ? 165 : 178, small ? 1410 : 1470, small ? 590 : 565];
  const free = small ? W : $("quote").offsetLeft - 16; // the part of the picture beside the form or the services
  const sky = small ? 0 : titleBox.offsetTop + titleBox.offsetHeight; // the headline stands here
  let s = Math.max(w / free, h / (part ? H * .8 : H - sky)), across = free;
  // On a tall screen there is room for the digger under the form, so the whole width can be used
  const under = $("quote").offsetTop + $("quote").offsetHeight + 12, full = Math.max(w / W, h / (H - sky), 303 / Math.max(1, H - under), 219 / Math.max(1, free - W / 2)); // and the building stays beside it
  if (!small && !part && full < s) { s = full; across = W; }
  const to = [x + w / 2 - across * s / 2, part ? y + h - H * s * .86 : y + h - H * s, W * s, H * s];
  const from = camera, start = performance.now(), time = now || calm || !from ? 0 : 900;
  cancelAnimationFrame(moving);
  const step = t => {
    const k = time ? Math.min(1, (t - start) / time) : 1, e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
    camera = from && time ? to.map((v, i) => from[i] + (v - from[i]) * e) : to;
    stage.querySelector("svg").setAttribute("viewBox", camera.join(" "));
    if (k < 1) return moving = requestAnimationFrame(step);
    if (!part) for (const a of stage.querySelectorAll(".tag")) {
      const px = (a.dataset.x - to[0]) / s, py = (a.dataset.y - to[1]) / s;
      a.hidden = false;
      a.hidden = px - a.offsetWidth / 2 < 4 || px + a.offsetWidth / 2 > (py - 22 < under ? free : W) - 4 || py < sky + 24 || py > H - 22;
      a.style.transform = `translate(${px - a.offsetWidth / 2}px,${py - 22}px)`;
    }
  };
  time ? moving = requestAnimationFrame(step) : step(start);
}
function openService(li) {
  for (const x of li.parentElement.children) { x.classList.toggle("open", x === li); x.querySelector("button").setAttribute("aria-expanded", x === li); }
}
function choose(id, li, now) {
  part = id;
  explorer.classList.toggle("chosen", !!id);
  $("whole").hidden = !id;
  for (const g of document.querySelectorAll(".group")) g.classList.toggle("on", g.id === id);
  for (const a of document.querySelectorAll(".jump a")) a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  if (id) { openService(li || $(id).querySelector("li")); document.querySelector(".index").scrollTop = 0; }
  lookAt(now);
}
// A link to a service, also an old one, opens it in the drawing. Other links go to their part of the page.
function goTo(hash, how) {
  const at = document.getElementById(hash.slice(1)), group = at?.closest(".group");
  if (group) { choose(group.id, at.closest("li"), true); (wide.matches ? $("services") : stage).scrollIntoView(how); } else at?.scrollIntoView(how);
}
explorer.addEventListener("click", e => {
  const a = e.target.closest(".jump a, .tag"), b = e.target.closest(".group h4 button");
  if (b) return openService(b.closest("li"));
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  history.replaceState(null, "", homeUrl(a.hash));
  const at = document.getElementById(a.hash.slice(1));
  choose(at.closest(".group").id, at.closest("li"));
  if (a.classList.contains("tag")) at.querySelector("button").focus({ preventScroll: true });
});
$("whole").onclick = () => { const a = document.querySelector(".jump [aria-current]"); choose(null); a?.focus({ preventScroll: true }); };
new ResizeObserver(() => lookAt(true)).observe(stage);
