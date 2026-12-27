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
      for (const c of word) { const s = document.createElement("span"); s.className = "letter"; s.style.setProperty("--i", i++); s.textContent = c; w.append(s); }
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
    letters(document.querySelector("#open b"));
    const title = document.querySelector(".say h1"), text = letters(title);
    count(document.querySelectorAll(".tag"));
    setTimeout(() => { root.classList.remove("opening"); title.textContent = text; title.removeAttribute("aria-label"); document.getElementById("open").remove(); }, 5200);
  }
  count(document.querySelectorAll("#popform>*"));

  // A part waits only if it is still below the screen
  const parts = [...document.querySelectorAll("#work,.stage,#about,.steps,.ask")];
  const reach = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    reach.unobserve(target);
    target.classList.add("come");
    target.classList.remove("wait");
    setTimeout(() => target.classList.remove("come"), 2400);
  }), { rootMargin: "0px 0px -18% 0px" });
  parts.forEach((part, n) => {
    if (part.getBoundingClientRect().top < innerHeight * .8 && !part.hidden) return;
    count(part.querySelectorAll("h2,h2+p,.job,.steps li,dl,#form"));
    part.classList.add("wait");
    if (n % 2) part.classList.add("flip");
    reach.observe(part);
  });
}
