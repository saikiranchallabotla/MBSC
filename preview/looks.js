// Colour buttons, for the trial copy only
{
  const LOOKS = [["now", "#f8f7f4", "#191919", "Black and yellow"], ["navy", "#10264a", "#fff", "Navy and gold"], ["green", "#163d2e", "#fff", "Green and gold"], ["brick", "#6b2415", "#fff", "Brick red"], ["night", "#171b22", "#dcae57", "Dark and gold"], ["sky", "#d9eef6", "#0d2f42", "Sky blue"]];
  const root = document.documentElement, box = document.createElement("div");
  box.id = "looks"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Try a colour"); box.append("Colours");
  const pick = name => { root.dataset.look = name; [...box.children].forEach(b => b.setAttribute("aria-pressed", b.value === name)); try { localStorage.setItem("look", name); } catch {} };
  LOOKS.forEach(([name, bg, ink, title], i) => { const b = document.createElement("button"); b.type = "button"; b.value = name; b.title = title; b.setAttribute("aria-label", `${i + 1}, ${title}`); b.textContent = i + 1; b.style.background = bg; b.style.color = ink; b.onclick = () => pick(name); box.append(b); });
  document.body.append(box);
  let was = "now"; try { was = localStorage.getItem("look") || was; } catch {}
  pick(was);
}
