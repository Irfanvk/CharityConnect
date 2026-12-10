self.addEventListener('push', (event) => {
  if (!event.data) {
    return;
  }

  let payload = {};
  try {
    payload = event.data.json();
  } catch {
    payload = { title: 'New Notification', body: event.data.text() };
  }

  const title = payload.title || 'New Notification';
  const data = payload.data || { url: '/Notifications' };
  const options = {
    body: payload.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-192.png',
    tag: payload.tag || 'charityhub-notification',
    data,
    renotify: false,
  };

  const unread = Number(payload.unread_count ?? data.unread_count);

  event.waitUntil((async () => {
    await self.registration.showNotification(title, options);

    if (Number.isFinite(unread) && self.navigator && 'setAppBadge' in self.navigator) {
      try {
        await (unread > 0 ? self.navigator.setAppBadge(unread) : self.navigator.clearAppBadge());
      } catch {
        // Badging is optional.
      }
    }

    // Tell open windows to refresh the bell and list immediately.
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    windows.forEach((client) => client.postMessage({ type: 'notification-received', unread_count: unread }));
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification?.data || {};
  const relativeUrl = data.link_url || data.url || '/Notifications';
  // openWindow requires an absolute URL; self.location.origin covers any domain (dev, Netlify, custom)
  let absoluteUrl = relativeUrl.startsWith('http') ? relativeUrl : self.location.origin + relativeUrl;
  // The app marks this notification read when it sees ?from_push=<id> (opening it = reading it).
  const notificationId = Number(data.notification_id);
  if (Number.isInteger(notificationId) && notificationId > 0) {
    try {
      const target = new URL(absoluteUrl);
      target.searchParams.set('from_push', String(notificationId));
      absoluteUrl = target.toString();
    } catch {
      // Keep the plain link.
    }
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          // The app listens for this message and routes in-app; navigate() is the fallback.
          client.postMessage({ type: 'notification-click', url: absoluteUrl, notification_id: notificationId || null });
          const focused = await client.focus();
          if (focused && 'navigate' in focused) {
            try {
              await focused.navigate(absoluteUrl);
            } catch {
              // Message-based routing already handled it.
            }
          }
          return focused;
        }
      }

      if (clients.openWindow) {
        return clients.openWindow(absoluteUrl);
      }

      return null;
    })
  );
});

// A payment screenshot shared from GPay, PhonePe, a bank app… ("Share" -> this app).
// Keep the file on this phone only and open the app's "Add this screenshot?" page; nothing is
// uploaded until the member confirms which payment it belongs to (src/pages/ShareReceive.jsx).
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'POST' || url.origin !== self.location.origin || url.pathname !== '/share-target') {
    return;
  }
  event.respondWith((async () => {
    try {
      const form = await event.request.formData();
      const file = form.getAll('screenshot').find((f) => f && typeof f === 'object' && f.size > 0);
      if (!file) return Response.redirect('/ShareReceive?error=nofile', 303);
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const cache = await caches.open('share-target-v1');
      // Only the newest few shared files are kept.
      const old = await cache.keys();
      await Promise.all(old.slice(0, Math.max(0, old.length - 4)).map((req) => cache.delete(req)));
      await cache.put(`/shared/${id}`, new Response(file, {
        headers: { 'content-type': file.type || 'image/jpeg', 'x-file-name': encodeURIComponent(file.name || 'screenshot.jpg') },
      }));
      return Response.redirect(`/ShareReceive?shared=${id}`, 303);
    } catch {
      return Response.redirect('/ShareReceive?error=failed', 303);
    }
  })());
});
