self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : "" };
  }

  const title =
    typeof payload.title === "string" && payload.title.trim()
      ? payload.title.trim().slice(0, 100)
      : "Occasions";
  const body = typeof payload.body === "string" ? payload.body.slice(0, 400) : "";
  let targetUrl = "/";
  try {
    const candidate = new URL(payload.url || "/", self.location.origin);
    if (candidate.origin === self.location.origin) {
      targetUrl = candidate.href;
    }
  } catch (error) {
    console.warn("Ignoring an invalid push notification URL.", error);
  }

  const options = {
    body,
    icon: "/images/occasions-logo.png",
    badge: "/images/occasions-logo.png",
    tag: typeof payload.id === "string" ? payload.id : "occasions-update",
    data: { url: targetUrl },
  };
  if (typeof payload.image === "string" && payload.image.startsWith("https://")) {
    options.image = payload.image;
  }

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  let targetUrl = self.location.origin + "/";
  try {
    const candidate = new URL(event.notification.data?.url || "/", self.location.origin);
    if (candidate.origin === self.location.origin) {
      targetUrl = candidate.href;
    }
  } catch (error) {
    console.warn("Ignoring an invalid notification click URL.", error);
  }

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const existingClient = clients.find((client) => {
        try {
          return new URL(client.url).origin === self.location.origin;
        } catch {
          return false;
        }
      });
      if (existingClient) {
        return existingClient.navigate(targetUrl).then((client) => client?.focus());
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});
