self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'JM Control Panel';
  const options = {
    body: data.body || 'Tienes una nueva notificación.',
    icon: data.icon || '/logo-light.svg',
    badge: data.badge || '/logo-light.svg',
    data: { url: data.url || '/' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      const existing = windowClients.find((client) => 'focus' in client);
      if (existing) return existing.focus();
      return clients.openWindow(url);
    }),
  );
});
