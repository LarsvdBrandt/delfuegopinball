// Laat een seintje zien, ook als de site dicht is. Bewaart zelf niets.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* leeg bericht */ }
  e.waitUntil(self.registration.showNotification(d.title || "Del Fuego Pinball", { body: d.body || "", tag: d.tag, renotify: Boolean(d.tag), icon: "/icon.png", vibrate: [200, 100, 200], data: { url: d.url || "/" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data.url, self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.split(/[?#]/)[0] === url);
    return open ? open.focus() : self.clients.openWindow(url);
  }));
});
