// Server for the MBSC website. Everyone can read and send an enquiry; only the signed-in owner can see enquiries or change anything.
import { DurableObject } from "cloudflare:workers";

const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { "cache-control": "no-store", ...headers } });
const no = (status, error) => json({ error }, status);
const DAYS = 30, MAX_PHOTO = 1.9e6, TRIES = 8, WAIT = 15 * 60e3;
const MAIN = "mbscconstructions.com";
const HOUR = 36e5, ASKS = 6, ASKS_DAY = 300; // enquiries allowed from one visitor in an hour, and from everyone in a day
const enc = new TextEncoder();
const INSTA = "https://www.instagram.com/mbscconstructionss/"; // as written in public/index.html
const b64 = data => btoa(String.fromCharCode(...new Uint8Array(data))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const PUSH = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/; // the alert services of the browsers

// The front page, with the words that the owner has changed already in it
async function page(req, env, ctx, url) {
  const own = { words: {} }, key = url.origin + "/own-words";
  try {
    let hit = await caches.default.match(key);
    if (!hit) {
      hit = await env.STORE.get(env.STORE.idFromName("main")).fetch(new Request(url.origin + "/api/words"));
      if (hit.ok) { hit = new Response(hit.body, { headers: { "content-type": "application/json", "cache-control": "max-age=30" } }); ctx.waitUntil(caches.default.put(key, hit.clone())); }
    }
    Object.assign(own, await hit.json());
  } catch {} // the page still opens, with its first words
  const headers = new Headers(req.headers);
  headers.delete("if-none-match"); headers.delete("if-modified-since");
  const res = await env.ASSETS.fetch(new Request(req, { headers }));
  if (!res.ok || !Object.keys(own.words).length && own.instagram == null) return res;
  let html = await res.text();
  if (own.instagram) html = html.replaceAll(INSTA, `https://www.instagram.com/${own.instagram}/`);
  const out = new Headers(res.headers);
  for (const h of ["etag", "content-length", "last-modified"]) out.delete(h);
  return new HTMLRewriter()
    .on("[data-w]", { element(e) {
      const w = own.words[e.getAttribute("data-w")];
      if (!w) return;
      e.setInnerContent(w.en);
      if (e.hasAttribute("data-n")) e.setAttribute("data-n", w.en);
    } })
    .on("head", { element(e) { e.append(`<script>window.WORDS=${JSON.stringify(own.words).replace(/</g, "\\u003c")}</script>`, { html: true }); } })
    .transform(new Response(html, { status: res.status, headers: out }));
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    // One address for everyone: the old and www addresses lead to the main one
    if (url.hostname === "www." + MAIN || url.hostname.endsWith(".workers.dev") || (req.headers.get("cf-visitor") || "").includes('"http"')) return Response.redirect(`https://${MAIN}${url.pathname}${url.search}`, 301);
    // Tells search engines which page to read, using whatever address the site is on
    if (url.pathname === "/robots.txt") return new Response(`User-agent: *\nAllow: /\nDisallow: /api/login\nDisallow: /api/wa\nSitemap: ${url.origin}/sitemap.xml\n`);
    if (url.pathname === "/sitemap.xml") return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url.origin}/</loc></url></urlset>`, { headers: { "content-type": "application/xml" } });
    if (url.pathname === "/owner") return Response.redirect(url.origin + "/#owner", 302);
    if (url.pathname === "/" && req.method === "GET") return page(req, env, ctx, url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    const photo = req.method === "GET" && url.pathname.startsWith("/api/photo/");
    const hd = url.search === "?hd", key = url.origin + url.pathname + (hd ? "?hd" : "");
    if (photo) { const hit = await caches.default.match(key); if (hit) return hit; }
    let res = await env.STORE.get(env.STORE.idFromName("main")).fetch(req);
    // Some small photos have a sharper copy in public/photos. The owner's own photo stays stored as it was.
    if (photo && hd && res.ok) {
      const sharp = await env.ASSETS.fetch(new Request(`${url.origin}/photos/${url.pathname.slice(11)}.jpg`));
      if (sharp.ok && sharp.headers.get("content-type") === "image/jpeg") res = new Response(sharp.body, { headers: res.headers });
    }
    if (photo && res.ok) ctx.waitUntil(caches.default.put(key, res.clone()));
    return res;
  }
};

export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS works(id TEXT PRIMARY KEY, data TEXT, made INTEGER);
      CREATE TABLE IF NOT EXISTS photos(id TEXT PRIMARY KEY, data BLOB, work TEXT, made INTEGER);
      CREATE TABLE IF NOT EXISTS tries(ip TEXT PRIMARY KEY, n INTEGER, since INTEGER);
      CREATE TABLE IF NOT EXISTS enquiries(id TEXT PRIMARY KEY, data TEXT, made INTEGER, done INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS sent(ip TEXT, at INTEGER);
      CREATE TABLE IF NOT EXISTS alerts(endpoint TEXT PRIMARY KEY, made INTEGER);`);
  }

  async mac(text) {
    const key = await crypto.subtle.importKey("raw", enc.encode(this.env.ADMIN_PASSWORD), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
  }
  // The owner can choose an own password. It is kept only as a code that cannot be turned back. A new ADMIN_PASSWORD secret puts it out of use.
  async ownPass() {
    const row = this.sql.exec("SELECT v FROM settings WHERE k = 'pass'").toArray()[0], p = row && JSON.parse(row.v);
    return p && p.under === b64(await this.mac("under")) ? p.code : null;
  }
  async passCode(password) { return b64(await this.mac("own:" + password)); }
  async token(until) { return until + "." + [...await this.mac("owner:" + until + (await this.ownPass() || ""))].map(b => b.toString(16).padStart(2, "0")).join(""); }
  async isOwner(req) {
    if (!this.env.ADMIN_PASSWORD) return false;
    const got = /(?:^|;\s*)owner=([^;]+)/.exec(req.headers.get("cookie") || "")?.[1] || "";
    const until = Number(got.split(".")[0]);
    if (!(until > Date.now())) return false;
    const a = enc.encode(got), b = enc.encode(await this.token(until));
    return a.length === b.length && crypto.subtle.timingSafeEqual(a, b);
  }

  async rightPass(password) {
    const own = await this.ownPass();
    return own ? crypto.subtle.timingSafeEqual(enc.encode(await this.passCode(password)), enc.encode(own)) : crypto.subtle.timingSafeEqual(await this.mac("p:" + password), await this.mac("p:" + this.env.ADMIN_PASSWORD));
  }

  async login(req) {
    const real = this.env.ADMIN_PASSWORD || "";
    if (real.length < 10) return no(503, "The owner password has not been set up yet. It needs at least 10 characters.");
    const ip = req.headers.get("cf-connecting-ip") || "local", now = Date.now();
    this.sql.exec("DELETE FROM tries WHERE since < ?", now - WAIT);
    const n = this.sql.exec("SELECT n FROM tries WHERE ip = ?", ip).toArray()[0]?.n || 0;
    if (n >= TRIES) return no(429, "Too many wrong tries. Please wait 15 minutes.");
    // Counted before checking, so many tries at once cannot slip past the limit
    this.sql.exec("INSERT INTO tries VALUES(?, 1, ?) ON CONFLICT(ip) DO UPDATE SET n = n + 1", ip, now);
    const { password } = await req.json().catch(() => ({}));
    if (!await this.rightPass(password)) return no(401, "That password is not right.");
    this.sql.exec("DELETE FROM tries WHERE ip = ?", ip);
    return json({ ok: true }, 200, { "set-cookie": `owner=${await this.token(now + DAYS * 864e5)}; Path=/api; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict` });
  }

  // The project shown on top: the one the owner chose, or else the newest
  mainId() {
    return this.sql.exec("SELECT id FROM works ORDER BY id = (SELECT v FROM settings WHERE k = 'main') DESC, made DESC LIMIT 1").toArray()[0]?.id;
  }
  setMain(id) { this.sql.exec("INSERT INTO settings VALUES('main', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", id); }

  waNumber(c) {
    if (c.by && !c.by.includes("whatsapp")) return "";
    const n = String(c.whatsapp || c.phone || "").replace(/\D/g, "").slice(-10);
    return n.length === 10 ? "91" + n : "";
  }

  // Alerts on the owner's own phones. The keys that prove an alert comes from this website are made once and stay here.
  async alertKeys() {
    const row = this.sql.exec("SELECT v FROM settings WHERE k = 'alertkeys'").toArray()[0];
    if (row) return JSON.parse(row.v);
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const made = { open: b64(await crypto.subtle.exportKey("raw", pair.publicKey)), closed: await crypto.subtle.exportKey("jwk", pair.privateKey) };
    this.sql.exec("INSERT INTO settings VALUES('alertkeys', ?) ON CONFLICT(k) DO NOTHING", JSON.stringify(made));
    return JSON.parse(this.sql.exec("SELECT v FROM settings WHERE k = 'alertkeys'").one().v);
  }
  // The alert itself is empty: no customer details pass through Google's or Apple's alert service. The phone then asks this server (GET alert).
  async alertAll(only) {
    const list = this.sql.exec("SELECT endpoint FROM alerts").toArray().map(r => r.endpoint).filter(e => !only || e === only);
    if (!list.length) return 0;
    const keys = await this.alertKeys(), key = await crypto.subtle.importKey("jwk", keys.closed, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    const sent = await Promise.all(list.map(async endpoint => {
      const part = x => b64(enc.encode(JSON.stringify(x)));
      const text = part({ typ: "JWT", alg: "ES256" }) + "." + part({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://" + MAIN });
      const sign = b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(text)));
      const res = await fetch(endpoint, { method: "POST", headers: { ttl: "86400", urgency: "high", authorization: `vapid t=${text}.${sign}, k=${keys.open}` }, signal: AbortSignal.timeout(10000) }).catch(() => null);
      if (res && (res.status === 404 || res.status === 410)) this.sql.exec("DELETE FROM alerts WHERE endpoint = ?", endpoint); // this phone turned alerts off
      return !!res && res.ok;
    }));
    return sent.filter(Boolean).length;
  }

  // A visitor's enquiry. It is confirmed only after it is stored.
  async enquire(req) {
    if (Number(req.headers.get("content-length")) > 2e4) return no(413, "This message is too long.");
    const b = await req.json().catch(() => null);
    if (!b || typeof b !== "object") return no(400, "Nothing was sent.");
    if (b.website) return json({ ok: true }); // a field people cannot see: only spam programs fill it
    const text = (k, max) => String(b[k] ?? "").trim().slice(0, max), wrong = (field, error) => json({ error, field }, 400);
    const e = { kind: ["visit", "window", "form"].includes(b.kind) ? b.kind : "callback", name: text("name", 80), phone: text("phone", 20), jobs: (Array.isArray(b.jobs) ? b.jobs : []).slice(0, 10).map(j => String(j).slice(0, 60)),
      place: text("place", 120), project: text("project", 120), email: text("email", 200), by: b.by === "email" ? "email" : "whatsapp", note: text("note", 2000) };
    if (e.name.length < 2) return wrong("name", "Please write your name.");
    if (e.by === "email") { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email)) return wrong("email", "Please write your email."); }
    else if (!/^\d{10,15}$/.test(e.phone.replace(/[\s()+.-]/g, ""))) return wrong("tel", "Please write a phone number with at least 10 digits.");
    if (!e.place && e.kind !== "window" && e.kind !== "form") return wrong("place", "Please write the area where the work is.");
    const now = Date.now(), id = /^[0-9a-f-]{36}$/.test(b.id) ? b.id : crypto.randomUUID(), data = JSON.stringify(e);
    // The same enquiry sent twice is kept once
    if (this.sql.exec("SELECT 1 FROM enquiries WHERE id = ? OR (data = ? AND made > ?)", id, data, now - HOUR).toArray().length) return json({ ok: true });
    const ip = req.headers.get("cf-connecting-ip") || "local";
    this.sql.exec("DELETE FROM sent WHERE at < ?", now - HOUR);
    if (this.sql.exec("SELECT count(*) n FROM sent WHERE ip = ?", ip).one().n >= ASKS || this.sql.exec("SELECT count(*) n FROM enquiries WHERE made > ?", now - 864e5).one().n >= ASKS_DAY)
      return no(429, "Too many enquiries were sent just now. Please try again after an hour, or contact us directly.");
    this.sql.exec("INSERT INTO sent VALUES(?, ?)", ip, now);
    this.sql.exec("INSERT INTO enquiries(id, data, made) VALUES(?, ?, ?)", id, data, now);
    this.ctx.waitUntil(this.alertAll().catch(() => {}));
    return json({ ok: true });
  }

  async fetch(req) {
    const url = new URL(req.url), [what, id] = url.pathname.slice(5).split("/"), go = req.method + " " + what;
    if (go === "GET site") {
      const contact = this.sql.exec("SELECT v FROM settings WHERE k = 'contact'").toArray()[0];
      const main = this.mainId();
      const c = contact ? JSON.parse(contact.v) : {};
      // The WhatsApp number is private: visitors only learn that there is one
      return json({ contact: { ...c, whatsapp: !!this.waNumber(c) }, works: this.sql.exec("SELECT id, data FROM works ORDER BY id = ? DESC, made DESC", main || "").toArray().map(r => ({ ...JSON.parse(r.data), id: r.id, main: r.id === main })) });
    }
    if (go === "GET photo") {
      const row = this.sql.exec("SELECT data FROM photos WHERE id = ?", id || "").toArray()[0];
      return row ? new Response(row.data, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } }) : no(404, "Photo not found.");
    }
    if (go === "GET words") {
      const words = this.sql.exec("SELECT v FROM settings WHERE k = 'words'").toArray()[0], contact = this.sql.exec("SELECT v FROM settings WHERE k = 'contact'").toArray()[0];
      return json({ words: words ? JSON.parse(words.v) : {}, instagram: contact && JSON.parse(contact.v).instagram });
    }
    if (go === "GET wa") { // opens a chat with the owner, with the visitor's text already written
      const contact = this.sql.exec("SELECT v FROM settings WHERE k = 'contact'").toArray()[0], n = contact && this.waNumber(JSON.parse(contact.v));
      return new Response(null, { status: 302, headers: { location: n ? `https://wa.me/${n}?text=${encodeURIComponent((url.searchParams.get("text") || "").slice(0, 3000))}` : "/#contact", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } });
    }
    if (go === "GET contact") {
      if (!await this.isOwner(req)) return no(401, "Please sign in.");
      const contact = this.sql.exec("SELECT v FROM settings WHERE k = 'contact'").toArray()[0];
      return json({ contact: contact ? JSON.parse(contact.v) : {} });
    }
    if (go === "GET me") return json({ owner: await this.isOwner(req) });

    if (go === "GET enquiries") return await this.isOwner(req)
      ? json({ enquiries: this.sql.exec("SELECT id, data, made, done FROM enquiries ORDER BY done, made DESC LIMIT 200").toArray().map(r => ({ ...JSON.parse(r.data), id: r.id, made: r.made, done: !!r.done })) })
      : no(401, "Please sign in.");

    if (go === "GET alert" || go === "GET alertkey") {
      if (!await this.isOwner(req)) return no(401, "Please sign in.");
      if (what === "alertkey") return json({ key: (await this.alertKeys()).open });
      // What the phone shows when an alert reaches it
      const test = this.sql.exec("SELECT v FROM settings WHERE k = 'alerttest'").toArray()[0];
      const last = this.sql.exec("SELECT id, data, made FROM enquiries ORDER BY made DESC LIMIT 1").toArray()[0];
      if (test && Date.now() - test.v < 6e4 && !(last && last.made > test.v)) return json({ test: true });
      if (!last) return json({});
      const e = JSON.parse(last.data);
      return json({ id: last.id, name: e.name, work: [e.jobs.join(", "), e.place].filter(Boolean).join(". ") });
    }

    // Everything below changes something: it must come from this website itself
    if (req.headers.get("origin") !== url.origin) return no(403, "Not allowed.");
    if (go === "POST enquiry") return this.enquire(req);
    if (go === "POST login") return this.login(req);
    if (go === "POST logout") return json({ ok: true }, 200, { "set-cookie": "owner=; Path=/api; Max-Age=0; HttpOnly; Secure; SameSite=Strict" });
    if (!await this.isOwner(req)) return no(401, "Please sign in.");

    if (go === "POST photos") {
      if (Number(req.headers.get("content-length")) > MAX_PHOTO) return no(413, "This photo is too large.");
      const data = await req.arrayBuffer(), b = new Uint8Array(data);
      if (data.byteLength > MAX_PHOTO) return no(413, "This photo is too large.");
      if (b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return no(400, "Only JPG photos can be stored.");
      const pid = crypto.randomUUID();
      this.sql.exec("DELETE FROM photos WHERE work IS NULL AND made < ?", Date.now() - 864e5);
      this.sql.exec("INSERT INTO photos VALUES(?, ?, NULL, ?)", pid, data, Date.now());
      return json({ id: pid });
    }
    if (go === "PUT main") {
      if (!this.sql.exec("SELECT 1 FROM works WHERE id = ?", id || "").toArray().length) return no(404, "This project was already deleted.");
      this.setMain(id);
      return json({ ok: true });
    }
    if (go === "DELETE enquiries") { this.sql.exec("DELETE FROM enquiries WHERE id = ?", id || ""); return json({ ok: true }); }
    if (go === "DELETE works") {
      this.sql.exec("DELETE FROM photos WHERE work = ?", id || "");
      this.sql.exec("DELETE FROM works WHERE id = ?", id || "");
      return json({ ok: true });
    }
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return no(400, "Nothing to save.");
    const text = (k, max) => String(body[k] ?? "").trim().slice(0, max);
    if (what === "alert" || what === "alerttest") {
      const endpoint = text("endpoint", 1000);
      let from; try { from = new URL(endpoint); } catch {}
      if (!from || from.protocol !== "https:" || !PUSH.test(from.host)) return no(400, "This browser cannot receive alerts.");
      if (go === "DELETE alert") { this.sql.exec("DELETE FROM alerts WHERE endpoint = ?", endpoint); return json({ ok: true }); }
      if (go === "POST alert") {
        this.sql.exec("INSERT INTO alerts VALUES(?, ?) ON CONFLICT(endpoint) DO UPDATE SET made = excluded.made", endpoint, Date.now());
        this.sql.exec("DELETE FROM alerts WHERE endpoint NOT IN (SELECT endpoint FROM alerts ORDER BY made DESC LIMIT 10)");
        return json({ ok: true });
      }
      if (go === "POST alerttest") {
        this.sql.exec("INSERT INTO settings VALUES('alerttest', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", String(Date.now()));
        return await this.alertAll(endpoint) ? json({ ok: true }) : no(502, "The test alert could not be sent. Please turn alerts off and on again.");
      }
    }
    if (go === "PUT contact") {
      const by = Array.isArray(body.by) ? ["whatsapp", "email"].filter(w => body.by.includes(w)) : ["whatsapp"];
      if (!by.length) return no(400, "Choose WhatsApp, email or both.");
      const insta = /^(?:(?:https?:\/\/)?(?:www\.)?instagram\.com\/)?@?([A-Za-z0-9._]{1,30})\/?(?:\?.*)?$/.exec(text("instagram", 300));
      if (!insta && text("instagram", 300)) return no(400, "Please write your Instagram ID, or paste the link of your Instagram page.");
      const c = JSON.stringify({ by, instagram: body.instagram === undefined ? undefined : insta ? insta[1] : "", phone: text("phone", 20), whatsapp: text("whatsapp", 20), email: text("email", 200), address: text("address", 200) });
      this.sql.exec("INSERT INTO settings VALUES('contact', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", c);
      return json({ ok: true });
    }
    if (go === "PUT words") {
      const old = this.sql.exec("SELECT v FROM settings WHERE k = 'words'").toArray()[0], words = old ? JSON.parse(old.v) : {};
      for (const [k, w] of Object.entries(body.words || {})) {
        const en = String(w?.en ?? "").replace(/\s+/g, " ").trim().slice(0, 600), te = String(w?.te ?? "").replace(/\s+/g, " ").trim().slice(0, 900);
        if (!/^[a-z0-9-]{1,40}$/.test(k) || !en) return no(400, "Please do not leave the English words empty.");
        if (/^num-\d$/.test(k) && !/^\d{1,6}$/.test(en)) return no(400, "Please write only digits in the numbers.");
        words[k] = { en, te };
      }
      if (Object.keys(words).length > 300) return no(400, "Too many words.");
      this.sql.exec("INSERT INTO settings VALUES('words', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", JSON.stringify(words));
      return json({ ok: true });
    }
    if (go === "PUT password") {
      if (!await this.rightPass(String(body.old ?? ""))) return no(400, "Your present password is not right.");
      const next = String(body.next ?? "");
      if (next.length < 10 || next.length > 100) return no(400, "The new password needs at least 10 characters.");
      this.sql.exec("INSERT INTO settings VALUES('pass', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", JSON.stringify({ under: b64(await this.mac("under")), code: await this.passCode(next) }));
      return json({ ok: true }, 200, { "set-cookie": `owner=${await this.token(Date.now() + DAYS * 864e5)}; Path=/api; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict` });
    }
    if (go === "PUT enquiries") { this.sql.exec("UPDATE enquiries SET done = ? WHERE id = ?", body.done ? 1 : 0, id || ""); return json({ ok: true }); }
    if (go === "POST works" || go === "PUT works") {
      const wid = go === "PUT works" ? id || "" : crypto.randomUUID();
      if (go === "PUT works" && !this.sql.exec("SELECT 1 FROM works WHERE id = ?", wid).toArray().length) return no(404, "This work was already deleted.");
      // Photos are kept by stage. Each photo must exist, be free or already in this project, and appear once.
      const seen = new Set(), stages = {};
      for (const key of ["before", "planning", "execution", "final"]) {
        const ids = body.stages?.[key];
        stages[key] = (Array.isArray(ids) ? ids.map(String) : []).slice(0, 10).filter(p => !seen.has(p) && seen.add(p)
          && this.sql.exec("SELECT 1 FROM photos WHERE id = ? AND (work IS NULL OR work = ?)", p, wid).toArray().length);
      }
      const photos = Object.values(stages).flat();
      const work = { title: text("title", 100), type: text("type", 60), place: text("place", 80), year: text("year", 4), note: text("note", 1000), stages, photos };
      if (!work.title || !photos.length) return no(400, "A project needs a name and at least one photo.");
      const main = body.main === true ? wid : this.mainId() || wid; // a new project takes the top place only when asked to
      this.ctx.storage.transactionSync(() => {
        this.setMain(main);
        this.sql.exec("INSERT INTO works VALUES(?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data", wid, JSON.stringify(work), Date.now());
        this.sql.exec("UPDATE photos SET work = '' WHERE work = ?", wid);
        for (const p of photos) this.sql.exec("UPDATE photos SET work = ? WHERE id = ?", wid, p);
        this.sql.exec("DELETE FROM photos WHERE work = ''");
      });
      return json({ id: wid });
    }
    return no(404, "Not found.");
  }
}
