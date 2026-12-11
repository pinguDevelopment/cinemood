**English** · [Deutsch](../de/android-schluessel.md)

# Signing key for the Android apps


The TV app and the phone app are signed with a secret key when they are built. Android only installs an
update if it is signed with the same key as the installed app. Whoever has the key can build "real"
updates. That's why it lives **only** in the GitHub secrets, never in the repo.

## Setup

On GitHub under **Settings → Secrets and variables → Actions → New repository secret**, create four secrets:

| Name | Content |
| --- | --- |
| `CINEMOOD_KEYSTORE_B64` | the key file (.jks) as Base64 text |
| `CINEMOOD_KEYSTORE_PASSWORD` | password of the key file |
| `CINEMOOD_KEY_ALIAS` | name of the key inside the file |
| `CINEMOOD_KEY_PASSWORD` | password of the key |

Create your own key (Java must be installed):

```sh
keytool -genkeypair -keystore cinemood-release.jks -storetype PKCS12 -alias cinemood \
  -keyalg RSA -keysize 4096 -validity 20000 -dname "CN=Cinemood"
base64 -w0 cinemood-release.jks   # put the output into CINEMOOD_KEYSTORE_B64
keytool -list -v -keystore cinemood-release.jks   # shows the SHA-256 fingerprint
```

Keep the key file and the passwords somewhere safe (e.g. a password manager). If the key is lost, nobody can
build updates for the installed apps anymore.

Without the secrets, GitHub only builds test APKs (with a debug key). Nothing is published then.

## Fingerprint for app links

For invite QR codes to open directly in the phone app, the server has to know the key's fingerprint. The
default is pinguDevelopment's key. With a different key, enter the SHA-256 fingerprint in Vercel as
`ANDROID_CERT_SHA256`.

## Changed the key?

Android doesn't allow an update over an app with a different key. After a change, every installed Cinemood app
has to be **uninstalled** once and the new APK installed fresh (TV: `/tv-app`, phone: `/handy-app`). After
that, updates work as usual again.
