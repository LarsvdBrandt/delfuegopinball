// Laat een seintje zien, ook als de site dicht is. Bewaart zelf niets. Aangezet op de Engelse site (sw.js?en), dan is het seintje Engels.
const taal = self.location.search === "?en" ? "en" : "nl";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* leeg bericht */ }
  const w = d[taal] || {}, url = (taal === "en" ? "/en" : "") + (d.url || "/");
  e.waitUntil(self.registration.showNotification(w.title || "Del Fuego Pinball", { body: w.body || "", tag: d.tag, renotify: Boolean(d.tag), icon: "/icon.png", vibrate: [200, 100, 200], data: { url } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data.url, self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.split(/[?#]/)[0] === url);
    return open ? open.focus() : self.clients.openWindow(url);
  }));
});
