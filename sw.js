// Minimal service worker for installability and Web Push.
// It does NOT cache anything, so tasks, balances and withdrawals are always fresh.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  // Only handle page loads: show a simple message if the phone is offline.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() =>
        new Response(
          '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<body style="background:#0a0f1a;color:#f1f5f9;font-family:sans-serif;text-align:center;padding:3rem">' +
          '<h2>You are offline</h2><p>Connect to the internet and reopen Apex Task Studio.</p></body>',
          { headers: { 'Content-Type': 'text/html' } }
        )
      )
    );
  }
});

// A push arrived from the server: show it.
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data.text() };
  }

  const options = {
    body: data.body || 'You have a new notification',
    data: { url: data.url || '/' }
  };
  if (data.tag) {
    options.tag = data.tag;      // groups alerts from the same chat
    options.renotify = true;     // still buzz when a grouped alert updates
  }

  event.waitUntil(
    self.registration.showNotification(data.title || 'Apex Task Studio', options)
  );
});

// The user tapped the notification: open or focus the right page.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const open = list.find((c) => c.url === target);
      return open ? open.focus() : self.clients.openWindow(target);
    })
  );
});
