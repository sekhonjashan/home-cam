// Shows the encrypted alerts sent by the camera at home.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (x) { /* still show something */ }
  e.waitUntil(note());
  e.waitUntil(self.registration.showNotification(d.title || 'Home Cam', {
    body: d.body || 'Open the camera to check.', icon: 'icon-192.png', tag: d.title || 'alert', renotify: true, timestamp: d.at || Date.now()
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(all => all.length ? all[0].focus() : self.clients.openWindow('./')));
});

// Remember that alerts really reach this phone, and tell the open page.
async function note() {
  const s = await self.registration.pushManager.getSubscription();
  if (s) await (await caches.open('home-cam')).put('confirmed', new Response(s.endpoint));
  for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage('alert');
}
