import "server-only";

/**
 * Sicherheits-Protokoll: abgelehnte Anmeldungen, fremde Origins und Rate-Limit-Treffer landen als eine
 * JSON-Zeile im Server-Log (Vercel: Logs, Docker: `docker compose logs`). Ohne E-Mail-Adressen, Codes oder
 * Tokens, die IP nur gekürzt.
 *
 * Alarm: Häufen sich solche Ereignisse (Standard 30 in 5 Minuten pro Server-Instanz), steht eine Zeile
 * mit [SICHERHEIT-ALARM] im Log. Ist SECURITY_ALERT_WEBHOOK gesetzt (https-Adresse, z. B. ein Discord-
 * oder Slack-Webhook), geht zusätzlich eine kurze Nachricht dorthin. Höchstens ein Alarm alle 5 Minuten.
 */
export type SecurityEvent = "login-failed" | "app-login-failed" | "google-login-failed" | "origin-blocked" | "rate-limited";

const WINDOW_MS = 5 * 60_000;
const recent: number[] = [];
let lastAlarm = 0;

function threshold(): number {
  const n = Number(process.env.SECURITY_ALARM_THRESHOLD);
  return Number.isInteger(n) && n > 0 ? n : 30;
}

/** IPv4 ohne letzte Stelle, IPv6 nur die ersten drei Blöcke: reicht zum Erkennen, verrät niemanden genau. */
export function shortIp(ip: string | null | undefined): string {
  if (!ip) return "unknown";
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return ip.replace(/\.\d{1,3}$/, ".x");
  if (ip.includes(":")) return `${ip.split(":").slice(0, 3).join(":")}::x`;
  return "unknown";
}

export function securityEvent(event: SecurityEvent, detail: { ip?: string | null; route?: string } = {}): void {
  console.warn(
    JSON.stringify({ security: event, route: detail.route?.slice(0, 60), ip: shortIp(detail.ip), at: new Date().toISOString() }),
  );
  const now = Date.now();
  recent.push(now);
  while (recent.length && recent[0] < now - WINDOW_MS) recent.shift();
  if (recent.length >= threshold() && now - lastAlarm > WINDOW_MS) {
    lastAlarm = now;
    void alarm(recent.length);
  }
}

async function alarm(count: number): Promise<void> {
  const text = `[SICHERHEIT-ALARM] Cinemood: ${count} abgelehnte Anfragen in 5 Minuten (Anmeldungen, fremde Origins, Rate-Limit). Server-Log prüfen.`;
  console.error(text);
  const url = process.env.SECURITY_ALERT_WEBHOOK?.trim();
  if (!url || !url.startsWith("https://")) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // "text" verstehen Slack und viele andere, "content" versteht Discord
      body: JSON.stringify({ text, content: text }),
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
  } catch (err) {
    console.error("Sicherheits-Alarm konnte nicht gesendet werden:", (err as Error).message);
  }
}

/** Nur für Tests: Zähler zurücksetzen. */
export function resetSecurityLog(): void {
  recent.length = 0;
  lastAlarm = 0;
}
