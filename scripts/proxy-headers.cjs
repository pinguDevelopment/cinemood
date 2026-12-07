// Wird beim Selbst-Hosten vor dem Server geladen (node -r ./scripts/proxy-headers.cjs ...).
// Entfernt IP-Header, die der Browser selbst mitschicken könnte. Next.js trägt danach die echte
// Adresse der Verbindung in x-forwarded-for ein. So lässt sich das Rate-Limit nicht mit einer
// gefälschten IP umgehen. Läuft ein eigener Reverse-Proxy davor (nginx, Caddy, Traefik), der diese
// Header selbst setzt: TRUST_PROXY=1, dann bleiben sie erhalten.
"use strict";
// eslint-disable-next-line @typescript-eslint/no-require-imports -- CommonJS-Datei, wird per node -r geladen
const http = require("node:http");

if (process.env.TRUST_PROXY !== "1") {
  const createServer = http.createServer;
  http.createServer = function (...args) {
    const server = createServer.apply(this, args);
    server.prependListener("request", (req) => {
      delete req.headers["x-forwarded-for"];
      delete req.headers["x-real-ip"];
    });
    return server;
  };
}
