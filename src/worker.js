// Server for the MBSC website. Everyone can read; only the signed-in owner can change anything.
import { DurableObject } from "cloudflare:workers";

const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { "cache-control": "no-store", ...headers } });
const no = (status, error) => json({ error }, status);
const DAYS = 30, MAX_PHOTO = 1.9e6, TRIES = 8, WAIT = 15 * 60e3;
const MAIN = "mbscconstructions.com";
const enc = new TextEncoder();

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    // One address for everyone: the old and www addresses lead to the main one
    if (url.hostname === "www." + MAIN || url.hostname.endsWith(".workers.dev") || (req.headers.get("cf-visitor") || "").includes('"http"')) return Response.redirect(`https://${MAIN}${url.pathname}${url.search}`, 301);
    // Tells search engines which page to read, using whatever address the site is on
    if (url.pathname === "/robots.txt") return new Response(`User-agent: *\nAllow: /\nDisallow: /api/login\nSitemap: ${url.origin}/sitemap.xml\n`);
    if (url.pathname === "/sitemap.xml") return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url.origin}/</loc></url></urlset>`, { headers: { "content-type": "application/xml" } });
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    const photo = req.method === "GET" && url.pathname.startsWith("/api/photo/");
    const key = url.origin + url.pathname;
    if (photo) { const hit = await caches.default.match(key); if (hit) return hit; }
    const res = await env.STORE.get(env.STORE.idFromName("main")).fetch(req);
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
      CREATE TABLE IF NOT EXISTS tries(ip TEXT PRIMARY KEY, n INTEGER, since INTEGER);`);
  }

  async mac(text) {
    const key = await crypto.subtle.importKey("raw", enc.encode(this.env.ADMIN_PASSWORD), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
  }
  async token(until) { return until + "." + [...await this.mac("owner:" + until)].map(b => b.toString(16).padStart(2, "0")).join(""); }
  async isOwner(req) {
    if (!this.env.ADMIN_PASSWORD) return false;
    const got = /(?:^|;\s*)owner=([^;]+)/.exec(req.headers.get("cookie") || "")?.[1] || "";
    const until = Number(got.split(".")[0]);
    if (!(until > Date.now())) return false;
    const a = enc.encode(got), b = enc.encode(await this.token(until));
    return a.length === b.length && crypto.subtle.timingSafeEqual(a, b);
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
    if (!crypto.subtle.timingSafeEqual(await this.mac("p:" + password), await this.mac("p:" + real))) return no(401, "That password is not right.");
    this.sql.exec("DELETE FROM tries WHERE ip = ?", ip);
    return json({ ok: true }, 200, { "set-cookie": `owner=${await this.token(now + DAYS * 864e5)}; Path=/api; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict` });
  }

  // The project shown on top: the one the owner chose, or else the newest
  mainId() {
    return this.sql.exec("SELECT id FROM works ORDER BY id = (SELECT v FROM settings WHERE k = 'main') DESC, made DESC LIMIT 1").toArray()[0]?.id;
  }
  setMain(id) { this.sql.exec("INSERT INTO settings VALUES('main', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", id); }

  async fetch(req) {
    const url = new URL(req.url), [what, id] = url.pathname.slice(5).split("/"), go = req.method + " " + what;
    if (go === "GET site") {
      const contact = this.sql.exec("SELECT v FROM settings WHERE k = 'contact'").toArray()[0];
      const main = this.mainId();
      return json({ contact: contact ? JSON.parse(contact.v) : {}, works: this.sql.exec("SELECT id, data FROM works ORDER BY id = ? DESC, made DESC", main || "").toArray().map(r => ({ ...JSON.parse(r.data), id: r.id, main: r.id === main })) });
    }
    if (go === "GET photo") {
      const row = this.sql.exec("SELECT data FROM photos WHERE id = ?", id || "").toArray()[0];
      return row ? new Response(row.data, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } }) : no(404, "Photo not found.");
    }
    if (go === "GET me") return json({ owner: await this.isOwner(req) });

    // Everything below changes something: it must come from this website itself
    if (req.headers.get("origin") !== url.origin) return no(403, "Not allowed.");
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
    if (go === "DELETE works") {
      this.sql.exec("DELETE FROM photos WHERE work = ?", id || "");
      this.sql.exec("DELETE FROM works WHERE id = ?", id || "");
      return json({ ok: true });
    }
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return no(400, "Nothing to save.");
    const text = (k, max) => String(body[k] ?? "").trim().slice(0, max);
    if (go === "PUT contact") {
      const c = JSON.stringify({ phone: text("phone", 20), whatsapp: text("whatsapp", 20), email: text("email", 200), address: text("address", 200) });
      this.sql.exec("INSERT INTO settings VALUES('contact', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", c);
      return json({ ok: true });
    }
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
