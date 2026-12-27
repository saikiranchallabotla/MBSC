// Owner area: sign in, read enquiries, add or change projects, change contact and company details.
// The server checks the sign-in on every change; this file only draws the screens.
const MAX_PHOTOS = 10; // in each stage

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

// People who asked for a call or a visit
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
  const card = e => el("div", { className: "lead-item" + (e.done ? " done" : "") }, el("h4", {}, e.name + (e.done ? " (done)" : "")),
    el("small", {}, new Date(e.made).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })),
    el("p", {}, el("a", { href: "tel:" + e.phone.replace(/[^\d+]/g, "") }, e.phone)),
    el("p", {}, [e.kind === "visit" ? "Wants a site visit" : "Wants a call", (e.jobs || []).length && "Work: " + e.jobs.join(", "), "Site: " + e.place, e.project && "Similar to: " + e.project, e.note].filter(Boolean).join("\n")),
    act(e.done ? "Mark as new" : "Mark as done", () => api("PUT", "enquiries/" + e.id, { done: !e.done })),
    act("Delete", async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Yes, delete it"; b.disabled = false; return new Promise(() => {}); } await api("DELETE", "enquiries/" + e.id); }));
  box.append(say, list);
  load();
  return box;
}

// About the company. Anything left empty does not appear on the website.
function drawCompanyForm() {
  const c = site.company, say = status();
  const area = (k, max) => el("textarea", { id: "co-" + k, rows: 3, maxLength: max, value: c[k] || "" });
  const about = area("about", 1000), areas = el("input", { id: "co-areas", maxLength: 300, value: c.areas || "" }), includes = area("includes", 600), excludes = area("excludes", 600);
  const lists = {};
  // A list the owner can add to: figures, people, reviews, questions, rates
  const lines = (key, add, fields) => {
    const rows = lists[key] = [], box = el("div", { className: "lines" });
    const put = (x = {}) => {
      const row = {}, node = el("div", {}, ...fields.map(([k, label, kind]) => {
        const id = `co-${key}-${k}-${crypto.randomUUID().slice(0, 6)}`;
        if (kind === "photo") {
          row[k] = { value: x[k] || "" };
          const pick = el("input", { type: "file", id, accept: "image/*" }), pic = el("div", { className: "thumbs" });
          const draw = () => pic.replaceChildren(...(row[k].value ? [el("div", {}, el("img", { src: photoUrl(row[k].value), alt: "" }))] : []));
          pick.onchange = async () => { try { tell(say, "Uploading photo"); row[k].value = (await api("POST", "photos", await shrink(pick.files[0]))).id; draw(); tell(say, "Photo ready. Remember to save."); } catch (err) { failed(say, err); } };
          draw();
          return el("div", {}, field(label, pick), pic);
        }
        row[k] = el(kind === "long" ? "textarea" : "input", { id, value: x[k] || "", maxLength: 600, ...(kind === "number" ? { inputMode: "numeric" } : {}) });
        return field(label, row[k]);
      }), el("button", { type: "button", className: "more", onclick() { node.remove(); rows.splice(rows.indexOf(row), 1); } }, "Remove"));
      rows.push(row); box.append(node);
    };
    (c[key] || []).forEach(put);
    return [box, el("button", { type: "button", className: "btn line", onclick: () => put() }, add)];
  };
  const part = (title, help, ...kids) => el("details", {}, el("summary", {}, title), el("div", { className: "fields" }, el("p", {}, help), ...kids));
  const form = el("form", { className: "box full", async onsubmit(e) {
    e.preventDefault();
    const body = { about: about.value, areas: areas.value, includes: includes.value, excludes: excludes.value };
    for (const k in lists) body[k] = lists[k].map(row => Object.fromEntries(Object.entries(row).map(([f, i]) => [f, i.value])));
    for (const r of body.rates) { for (const k of ["low", "high"]) r[k] = r[k].replace(/[^\d.]/g, ""); if ((r.type || r.finish) && !(+r.low > 0 && +r.high >= +r.low)) return tell(say, "Each rate needs a lowest and a highest amount, and the highest cannot be smaller.", true); }
    try { await api("PUT", "company", body); await loadSite(); tell(say, "Company details saved."); } catch (err) { failed(say, err); }
  } }, el("div", { className: "wide" }, el("h3", {}, "About your company"), el("p", {}, "Fill in only what is true and approved. Anything left empty does not appear on the website.")),
    el("div", { className: "wide" },
      part("About us and where you work", "This text replaces the one in About us.", field("About us", about), field("Areas you work in", areas)),
      part("Your numbers", "For example 12 and Projects completed.", ...lines("figures", "Add a number", [["value", "Number"], ["label", "What it counts"]])),
      part("Your team", "The founder, engineers and supervisors.", ...lines("team", "Add a person", [["name", "Name"], ["role", "What they do"], ["photo", "Photo", "photo"]])),
      part("Client reviews", "Only real reviews, with the client's permission.", ...lines("reviews", "Add a review", [["text", "What they said", "long"], ["name", "Client's name"], ["link", "Link to the review, if it is on Google"]])),
      part("Common questions", "For example: Do you charge for a site visit? Which areas do you cover? Is there a warranty?", ...lines("faqs", "Add a question", [["q", "Question"], ["a", "Your answer", "long"]])),
      part("Cost calculator", "It appears on the website after you add a rate and what it includes. Rates are in rupees for each sq ft of built-up area.", ...lines("rates", "Add a rate", [["type", "Type of building, for example Independent house"], ["finish", "Finish, for example Standard"], ["low", "Lowest rate", "number"], ["high", "Highest rate", "number"]]), field("What the rate includes", includes), field("What it does not include", excludes))),
    el("div", { className: "wide" }, say, el("button", { className: "btn" }, "Save company details")));
  return form;
}

const MORE = [["summary", "One line for the project card, for example G+1 duplex villa"], ["area", "Built-up area"], ["duration", "Time taken"], ["status", "Status, for example Completed"], ["needs", "What the client needed", 1], ["scope", "Your work in this project", 1], ["challenge", "The main challenge", 1], ["solution", "What you did about it", 1], ["result", "The result", 1], ["quote", "What the client said, with their permission", 1]];
function drawDesk(editing) {
  const w = editing || {};
  const stages = stagesOf(w);

  // Add or edit a work
  const title = el("input", { id: "wtitle", required: true, maxLength: 100, value: w.title || "", placeholder: "Example: Two-floor house" });
  const type = el("select", { id: "wtype" }, ...JOBS.map(j => el("option", {}, j)));
  type.value = w.type || "Building construction";
  const place = el("input", { id: "wplace", maxLength: 80, value: w.place || "", placeholder: "Area and town" });
  const year = el("input", { id: "wyear", inputMode: "numeric", maxLength: 4, pattern: "[0-9]{4}", title: "Four digits", value: w.year || "" });
  const note = el("textarea", { id: "wnote", rows: 3, maxLength: 1000, value: w.note || "" });
  const extra = Object.fromEntries(MORE.map(([k, , long]) => [k, el(long ? "textarea" : "input", { id: "w" + k, maxLength: long ? 600 : 100, value: w[k] || "" })]));
  const extras = el("details", { className: "wide" }, el("summary", {}, "More details, if you have them"), el("div", { className: "fields" }, ...MORE.map(([k, label]) => field(label, extra[k]))));
  // Main project or one of the others. There is always exactly one main project.
  const current = site.works.find(x => x.main), isMain = !current || current.id === w.id;
  const spot = (id, text, on) => el("label", {}, el("input", { type: "radio", name: "spot", id, checked: on, disabled: isMain, onchange: () => tellSpot() }), el("span", {}, text));
  const mainBox = spot("spot-main", "Main project", isMain), otherBox = spot("spot-other", "Other projects", !isMain);
  const hint = el("p", {});
  const tellSpot = () => hint.textContent = !current ? "Your first project is the main project."
    : isMain ? "This is your main project. To change it, choose Make main next to another project."
    : mainBox.firstChild.checked ? `This will be shown on top. "${current.title}" will move to Other projects.`
    : "Customers will see this after the main project.";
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
    const body = { title: title.value, type: type.value, place: place.value, year: year.value, note: note.value, stages, main: mainBox.firstChild.checked, ...Object.fromEntries(MORE.map(([k]) => [k, extra[k].value])) };
    try {
      await (editing ? api("PUT", "works/" + w.id, body) : api("POST", "works", body));
      await loadSite();
      drawDesk();
      tell(document.querySelector("#owner .cols .say2"), editing ? "Changes saved." : "Added. Customers can see it now.");
    } catch (err) { failed(say, err); save.disabled = false; }
  } }, el("h3", { className: "wide" }, editing ? "Edit this project" : "Add a project"),
    where,
    ...boxes,
    field("Name of the project", title, true), field("Type of work", type), field("Year completed", year), field("Place", place, true), field("Short description", note, true), extras, say,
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
  const ch = inp("hours", c.hours), cm = inp("map", c.map, "url"); cm.maxLength = 500;
  const cp = inp("phone", c.phone, "tel"), cw = inp("whatsapp", c.whatsapp, "tel"), ce = inp("email", c.email, "email"), ca = inp("address", c.address);
  const contact = el("form", { async onsubmit(e) {
    e.preventDefault();
    for (const n of [cp, cw]) if (n.value && tenDigits(n.value).length !== 10) return tell(csay, "Phone numbers need 10 digits.", true);
    try { await api("PUT", "contact", { phone: cp.value, whatsapp: cw.value, email: ce.value, address: ca.value, hours: ch.value, map: cm.value }); await loadSite(); tell(csay, "Contact details saved."); }
    catch (err) { failed(csay, err); }
  } }, el("h3", { className: "wide" }, "Contact details"), field("Phone", cp, true), field("WhatsApp, if different", cw, true), field("Email", ce, true), field("Office address", ca, true), field("Working hours", ch, true), field("Google Maps link to your office", cm, true), csay,
    el("div", { className: "wide" }, el("button", { className: "btn" }, "Save details")));

  $("owner").replaceChildren(el("div", { className: "in" },
    el("div", { className: "row" }, el("h2", { style: "margin-right:auto" }, "Manage your website"),
      el("a", { className: "btn line", href: "#top" }, "View website"),
      window.previewApi ? null : el("button", { className: "btn", type: "button", async onclick() { await api("POST", "logout").catch(() => {}); drawLogin(); } }, "Sign out")),
    window.previewApi ? el("p", { className: "note" }, "This is a trial copy. What you add here is kept only in this browser, and no password is asked. The live website will ask for your password.") : null,
    drawEnquiries(),
    el("div", { className: "cols" }, form, el("div", { className: "side" }, list, contact)), drawCompanyForm()));
}
