**English** · [Deutsch](../de/sicherheit-checkliste.md)

# Security checklist for running Cinemood

The code protects the app by itself. A few things, though, only the operator can set, in Vercel, Supabase
and GitHub. Go through this list once before launch and now and then afterwards.

## Vercel (Project → Settings → Environment Variables)

- Leave `ALLOWED_ORIGINS` empty or enter exact addresses only. Wildcards like `https://*.devtunnels.ms` no
  longer work in production, but they don't belong there either.
- No `AUTH_MOCK` or `TMDB_MOCK` variables (they have no effect in production, but shouldn't be there at all).
- `APP_SECRET` long and random (at least 32 characters), stored nowhere else.
- Optionally set `SECURITY_ALERT_WEBHOOK` (e.g. a Discord webhook) to get a message when many requests are
  rejected.
- Optionally `DATABASE_CA_CERT`: in Supabase under **Project Settings → Database → SSL Configuration**,
  download the certificate and paste its content. The app then verifies the database's certificate.
  After setting it, create a round once to check that the connection works.

## Supabase

- **Authentication → URL Configuration:** Site URL and Redirect URLs only with your own address
  (e.g. `https://cinemood.yugusaa.de/**`), nothing else.
- **Authentication → Providers → Email:** expiry of the email link or code at 1 hour (3600 seconds) or less.
- All SQL updates from `supabase/` applied (or `supabase/neu-aufsetzen.sql` for a fresh start). They include
  row level security (RLS) for every table.

## Accounts with a second factor

Turn on two-factor sign-in for **GitHub**, **Vercel**, **Supabase**, **Google Cloud** (Google sign-in) and
**TMDB**. Whoever takes over one of these accounts takes over the app.

## Android apps

The signing key lives only in the GitHub secrets: [Set up the signing key](android-signing-key.md).

## Where are security events?

Rejected sign-ins, foreign origins and rate limit hits show up as a line containing `"security"` in the server
log (Vercel: **Logs**, Docker: `docker compose logs`). When they pile up, also `[SICHERHEIT-ALARM]`.
