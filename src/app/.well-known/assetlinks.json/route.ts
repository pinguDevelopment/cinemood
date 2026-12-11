/**
 * Digital Asset Links: Damit öffnen Einladungs-QR-Codes (/r/CODE) direkt in der Handy-App,
 * statt im Browser. Android lädt diese Datei beim Installieren der App und prüft den Signier-Schlüssel.
 *
 * Standard ist der Fingerabdruck des geheimen Release-Schlüssels von pinguDevelopment (nur in den GitHub-Secrets,
 * siehe docs/de/android-schluessel.md). Der Fingerabdruck selbst ist öffentlich und kein Geheimnis.
 * Wer die App mit einem anderen Schlüssel baut, trägt dessen SHA-256 in ANDROID_CERT_SHA256 ein
 * (mehrere durch Komma getrennt).
 */
const RELEASE_CERT = "0E:2F:E9:4F:9D:FB:2C:44:66:B9:BB:E4:5A:4A:86:9B:2F:88:10:29:E8:3D:8A:20:1D:B7:7D:B1:CA:B3:08:02";

export function GET() {
  const certs = (process.env.ANDROID_CERT_SHA256 || RELEASE_CERT)
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter((s) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(s));
  return Response.json(
    [
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: { namespace: "android_app", package_name: "app.cinemood.handy", sha256_cert_fingerprints: certs },
      },
    ],
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
