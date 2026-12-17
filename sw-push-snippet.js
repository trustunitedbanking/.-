/* Add this to the END of your existing sw.js (same folder as the app).
   It shows the phone notification when Firebase pushes a message while the app is closed. */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (_) {}
  const n = d.notification || {}, x = d.data || {};
  e.waitUntil(self.registration.showNotification(n.title || x.title || 'Trust United', {
    body: n.body || x.body || '',
    icon: 'icon-192.png', badge: 'icon-192.png',
    tag: x.tag || ('tu' + Date.now()), renotify: true, vibrate: [80, 40, 80],
    data: { url: './' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return clients.openWindow('./');
  }));
});
