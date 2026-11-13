self.addEventListener("push", (event) => {
  if (!event.data) return;

  const data = event.data.json();
  const options = {
    badge: "/icons/icon.svg",
    body: data.body,
    data: {
      dateOfArrival: Date.now(),
      primaryKey: "sklon-notification",
    },
    icon: data.icon || "/icons/icon.svg",
    vibrate: [100, 50, 100],
  };

  event.waitUntil(
    globalThis.registration.showNotification(data.title ?? "Sklon", options)
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url ?? "/";

  event.waitUntil(
    // eslint-disable-next-line no-undef
    clients
      .matchAll({ includeUncontrolled: true, type: "window" })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url === targetUrl && "focus" in client) {
            return client.focus();
          }
        }
        // eslint-disable-next-line no-undef
        if (clients.openWindow) {
          // eslint-disable-next-line no-undef
          return clients.openWindow(targetUrl);
        }
        return;
      })
  );
});
