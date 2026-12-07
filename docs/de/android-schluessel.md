[English](../en/android-signing-key.md) · **Deutsch**

# Signier-Schlüssel für die Android-Apps


Die Fernseher-App und die Handy-App werden beim Bauen mit einem geheimen Schlüssel signiert. Android
installiert ein Update nur, wenn es mit demselben Schlüssel signiert ist wie die installierte App. Wer den
Schlüssel hat, kann also „echte“ Updates bauen. Deshalb liegt er **nur** in den GitHub-Secrets, nie im Repo.

## Einrichten

In GitHub unter **Settings → Secrets and variables → Actions → New repository secret** vier Secrets anlegen:

| Name | Inhalt |
| --- | --- |
| `CINEMOOD_KEYSTORE_B64` | die Schlüsseldatei (.jks) als Base64-Text |
| `CINEMOOD_KEYSTORE_PASSWORD` | Passwort der Schlüsseldatei |
| `CINEMOOD_KEY_ALIAS` | Name des Schlüssels in der Datei |
| `CINEMOOD_KEY_PASSWORD` | Passwort des Schlüssels |

Eigenen Schlüssel erzeugen (Java muss installiert sein):

```sh
keytool -genkeypair -keystore cinemood-release.jks -storetype PKCS12 -alias cinemood \
  -keyalg RSA -keysize 4096 -validity 20000 -dname "CN=Cinemood"
base64 -w0 cinemood-release.jks   # Ausgabe in CINEMOOD_KEYSTORE_B64 eintragen
keytool -list -v -keystore cinemood-release.jks   # zeigt den SHA-256-Fingerabdruck
```

Die Schlüsseldatei und die Passwörter danach an einem sicheren Ort aufbewahren (z. B. Passwort-Manager).
Geht der Schlüssel verloren, kann niemand mehr Updates für die installierten Apps bauen.

Ohne die Secrets baut GitHub nur Test-APKs (mit einem Debug-Schlüssel). Veröffentlicht wird dann nichts.

## Fingerabdruck für App-Links

Damit Einladungs-QR-Codes direkt in der Handy-App aufgehen, muss der Server den Fingerabdruck des Schlüssels
kennen. Standard ist der Schlüssel von pinguDevelopment. Bei einem anderen Schlüssel den SHA-256-Fingerabdruck
in Vercel als `ANDROID_CERT_SHA256` eintragen.

## Schlüssel gewechselt?

Android lässt kein Update über eine App mit anderem Schlüssel zu. Nach einem Wechsel muss jede installierte
Cinemood-App einmal **deinstalliert** und die neue APK frisch installiert werden (Fernseher: `/tv-app`,
Handy: `/handy-app`). Danach funktionieren Updates wieder wie gewohnt.
