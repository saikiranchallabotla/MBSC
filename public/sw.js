// Only for the owner's phone: shows an alert when a customer sends an enquiry. It is installed from the owner area.
addEventListener("install", () => skipWaiting());
addEventListener("activate", e => e.waitUntil(clients.claim()));
addEventListener("push", e => e.waitUntil((async () => {
  // Signed out, or no internet at that moment: the alert still appears, without the details
  const d = await fetch("/api/alert", { cache: "no-store" }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const [title, body] = d.test ? ["Test alert", "Alerts work on this phone."] : ["New enquiry" + (d.name ? ": " + d.name : ""), (d.work ? d.work + ". " : "") + "Tap to see it."];
  await registration.showNotification(title, { body, icon: "/icon.png", tag: d.test ? "test" : d.id || "enquiry" });
})()));
addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const open = (await clients.matchAll({ type: "window" }))[0];
    if (open) { await open.navigate("/?" + Date.now() + "#owner").catch(() => {}); return open.focus(); }
    return clients.openWindow("/#owner");
  })());
});
