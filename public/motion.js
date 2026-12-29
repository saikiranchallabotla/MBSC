// Movement that is not in the drawing: letters, and parts that come in when they are reached. The look of each is in site.css.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const root = document.documentElement;
  const count = (list, from = 0) => [...list].forEach((n, i) => n.style.setProperty("--i", i + from));

  // Splits a line into words and letters. Screen readers still get the whole line.
  const letters = line => {
    const text = line.textContent.trim();
    let i = 0;
    const words = text.split(" ").map(word => {
      const w = document.createElement("span");
      w.className = "word";
      for (const c of root.lang === "te" ? [word] : word) { const s = document.createElement("span"); s.className = "letter"; s.style.setProperty("--i", i++); s.textContent = c; w.append(s); }
      return w;
    });
    const all = document.createElement("span");
    all.setAttribute("aria-hidden", "true");
    words.forEach((w, n) => all.append(...(n ? [" ", w] : [w])));
    line.setAttribute("aria-label", text);
    line.replaceChildren(all);
    return text;
  };
  if (root.classList.contains("opening")) {
    document.querySelectorAll("#open :is(b,p)").forEach(letters);
    count(document.querySelectorAll("#open s"));
    const title = document.querySelector(".say h1"), text = letters(title);
    count(document.querySelectorAll(".tag"));
    // A tap or a key goes straight to the site
    const LIFT = 3000, skip = () => document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().endTime < 1e5 && a.currentTime < LIFT) a.currentTime = LIFT; });
    for (const e of ["pointerdown", "keydown", "wheel"]) addEventListener(e, skip, { once: true, passive: true });
    setTimeout(() => { root.classList.remove("opening"); title.textContent = text; title.removeAttribute("aria-label"); document.getElementById("open").remove(); }, 6800);
  }
  count(document.querySelectorAll("#popform>*"));

  // A heading comes up word by word, then goes back to plain text
  const rise = h => {
    const text = letters(h);
    h.querySelectorAll(".word").forEach((w, i) => { const s = document.createElement("span"); s.className = "letter"; s.style.setProperty("--i", i); s.textContent = w.textContent; w.replaceChildren(s); });
    setTimeout(() => { h.textContent = text; h.removeAttribute("aria-label"); }, 2300);
  };
  // A number counts up to its value
  const climb = n => {
    const end = +n.dataset.n, start = performance.now(), T = 1700;
    const step = now => { const k = Math.min(1, Math.max(0, now - start) / T); n.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };

  // A part waits only if it is still below the screen
  const parts = [...document.querySelectorAll("#count,#work,.stage,#about,.steps,.ask")];
  const reach = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    reach.unobserve(target);
    target.classList.add("come");
    for (const h of target.querySelectorAll("h2")) rise(h);
    for (const n of target.querySelectorAll("[data-n]")) climb(n);
    target.classList.remove("wait");
    setTimeout(() => target.classList.remove("come"), 2400);
  }), { rootMargin: "0px 0px -18% 0px" });
  // Points come one by one, each when it is on the screen
  const NEXT = 420;
  for (const box of document.querySelectorAll(".stage,.why,.steps ol")) {
    const points = [...box.querySelectorAll(".job,li")].filter(x => x.getBoundingClientRect().top > innerHeight * .8), line = [];
    let busy = false;
    const next = () => {
      const x = line.shift();
      busy = !!x;
      if (!x) return;
      x.classList.add("now"); x.classList.remove("one");
      setTimeout(() => x.classList.remove("now"), 1500);
      setTimeout(next, NEXT);
    };
    const look = new IntersectionObserver(list => {
      for (const { target, isIntersecting } of list) if (isIntersecting) { look.unobserve(target); line.push(target); }
      line.sort((a, b) => points.indexOf(a) - points.indexOf(b));
      if (!busy && line.length) { busy = true; setTimeout(next, 250); }
    }, { rootMargin: "0px -20px -10% 60px" });
    for (const x of points) { x.classList.add("one"); look.observe(x); }
  }
  parts.forEach((part, n) => {
    if (part.getBoundingClientRect().top < innerHeight * .8 && !part.hidden) return;
    count(part.querySelectorAll("h2,h2+p,dl,#form,.count li"));
    part.classList.add("wait");
    if (n % 2) part.classList.add("flip");
    reach.observe(part);
  });
}
