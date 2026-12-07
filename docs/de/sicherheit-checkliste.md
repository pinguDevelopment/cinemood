[English](../en/security-checklist.md) · **Deutsch**

# Sicherheits-Checkliste für den Betrieb

Der Code schützt die App von selbst. Ein paar Dinge stellt aber nur der Betreiber ein, in Vercel, Supabase
und GitHub. Diese Liste einmal vor dem Start und danach gelegentlich durchgehen.

## Vercel (Project → Settings → Environment Variables)

- `ALLOWED_ORIGINS` leer lassen oder nur exakte Adressen eintragen. Platzhalter wie `https://*.devtunnels.ms`
  wirken in Produktion nicht mehr, gehören dort aber auch nicht hin.
- Keine Variablen `AUTH_MOCK` oder `TMDB_MOCK` (wirken in Produktion zwar nicht, sollen dort aber gar nicht stehen).
- `APP_SECRET` lang und zufällig (mindestens 32 Zeichen), nirgends sonst gespeichert.
- Optional `SECURITY_ALERT_WEBHOOK` setzen (z. B. Discord-Webhook), dann kommt bei vielen abgelehnten
  Anfragen eine Nachricht.
- Optional `DATABASE_CA_CERT`: In Supabase unter **Project Settings → Database → SSL Configuration** das
  Zertifikat herunterladen und den Inhalt eintragen. Danach prüft die App das Zertifikat der Datenbank.
  Nach dem Setzen einmal eine Runde erstellen, um zu sehen, dass die Verbindung klappt.

## Supabase

- **Authentication → URL Configuration:** Site URL und Redirect URLs nur mit der eigenen Adresse
  (z. B. `https://cinemood.yugusaa.de/**`), keine fremden.
- **Authentication → Providers → Email:** Ablauf des Mail-Links bzw. Codes auf 1 Stunde (3600 Sekunden)
  oder weniger.
- Alle SQL-Updates aus `supabase/` eingespielt (oder `supabase/neu-aufsetzen.sql` bei einem Neustart). Darin ist
  auch der Zeilenschutz (RLS) für alle Tabellen.

## Konten mit zweitem Faktor

Zwei-Faktor-Anmeldung einschalten für **GitHub**, **Vercel**, **Supabase**, **Google Cloud** (Google-Login)
und **TMDB**. Wer eines dieser Konten übernimmt, übernimmt die App.

## Android-Apps

Der Signier-Schlüssel liegt nur in den GitHub-Secrets: [Signier-Schlüssel einrichten](android-schluessel.md).

## Wo stehen Sicherheits-Ereignisse?

Abgelehnte Anmeldungen, fremde Origins und Rate-Limit-Treffer stehen als Zeile mit `"security"` im Server-Log
(Vercel: **Logs**, Docker: `docker compose logs`). Bei Häufung zusätzlich `[SICHERHEIT-ALARM]`.
