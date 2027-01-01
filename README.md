# Phone check

Two people, in person, put one shared TOTP secret into their authenticator apps. On a later call, each proves who they are.

**Use it: https://steelgarden.github.io/TOTPGen/**

Everything is in one file: `dist/index.html`. No server, accounts, storage or analytics.

## Setting up a pair

1. Open the page, then turn on airplane mode. It keeps working.
2. Enter both names. Each person scans a QR code. Both codes hold the same secret, but each entry is named after the *other* person.
3. Check both apps show the code on the page, then erase.

**Laptop:** both people scan its screen. **One phone:** the other person scans it, then the phone's owner uses "Can't scan?" to open their authenticator or type the key. If the phone drops the tab while switching apps, the secret is gone: delete the entry and start over.

## On a call

The caller reads the first 3 digits. The person who answered checks them, then reads the last 3. The person who answered never goes first. That order stops someone from calling you, collecting half a code, and using it on the other person.

A blind guess of 3 digits succeeds 1 time in 1000, so hang up on a wrong answer. Codes don't stop a scammer relaying a live conversation between both of you, or help if someone has an unlocked phone. If it matters, hang up and call back on a known number.

## Why the secret stays local

- It comes from `crypto.getRandomValues` (160 bits) and lives only in page memory.
- A Content Security Policy blocks fetches, images, form posts and any script or style not matching its hash.
- CSP does not block everything (page navigation, for example), and a host could serve altered code. Airplane mode until the tab is closed covers the first; your own checked copy covers the second. Browser extensions can read any page, so use a private window.

Erasing is best effort: browsers give no way to guarantee memory is cleared.

## Authenticator apps

Pick one that works without an account, and turn off cloud sync and backup in its settings. Without a backup, losing the phone means setting up again in person.

## Hosting

Desktop browsers can open the file directly. Phones generally need it served over **https** from any static host. Put only `dist/index.html` there.

## Development

`npm run build` and `npm test`. No dependencies to install. Sources are in `src/`; the QR encoder in `vendor/` is an unmodified copy of `qrcode-generator` 1.4.4 (MIT). The build prints the file's SHA-256 so you can compare a hosted copy.

To publish, commit the built `dist/index.html`, then run `git subtree push --prefix dist origin gh-pages`. To check the live copy, compare these:

```
curl -s https://steelgarden.github.io/TOTPGen/ | shasum -a 256
shasum -a 256 dist/index.html
```
