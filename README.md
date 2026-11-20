# Live Results Search

Search the Pro Timing live results by class, rider name, race number or bike.
Data source and official screen: https://protiming.co.za/live/live.html

## What is here

| File | Purpose |
| --- | --- |
| `index.html` | The app. One self-contained page that works on phone, tablet and desktop. |
| `manifest.webmanifest`, `sw.js`, `icons/` | Make the page installable ("Add to Home Screen") and usable offline. |
| `downloads/results-search.html` | Single-file version. Open it on any device, no install needed. |
| `downloads/results-search-app.zip` | The installable app, ready to upload to a web host. |
| `downloads/results-search.apk` | Android app (Android 6 and newer). Shows live results. |
| `android/` | Source and build script for the APK. |
| `tools/update_snapshot.py` | Refreshes the saved results copy and rebuilds `downloads/`. |

## Features

- Class chips with rider counts. Pick a class to see only that class, ranked by class position.
- Search by name, number, bike or class. Several words narrow the result ("ktm masters").
- Sort by position, best lap, name or number.
- Tap a rider for every column from the timing feed.
- Links to the official live timing page and protiming.co.za.
- Shareable links, for example `index.html#class=OR1+Pro`.

## Live data: read this

The app reads `https://protiming.co.za/live/r1.json`, the same feed the official page uses.
The Pro Timing server does not send a cross-origin (CORS) header, so browsers only allow
that feed to be read by pages hosted on protiming.co.za itself.

- **Hosted on protiming.co.za** (for example upload the zip contents to `/live/search/`):
  fully live, refreshes automatically.
- **Hosted anywhere else, or opened as a file:** shows the saved copy built into the page
  and says so with a "Saved copy" badge. The "Official live timing" button always opens the live screen.

To make it live from any host, the site owner can add this to `/live/.htaccess`:

```apache
<FilesMatch "^r\d+\.json$">
  Header set Access-Control-Allow-Origin "*"
</FilesMatch>
```

To refresh the saved copy:

```bash
python3 tools/update_snapshot.py
```

## Android app (APK)

`downloads/results-search.apk` wraps the same page in a native Android app. The app
fetches the Pro Timing feed itself, so the cross-origin limit below does not apply:
it shows live results wherever it is installed. Links to protiming.co.za open in the phone's browser.

Install: copy the APK to the phone, open it, and allow "Install unknown apps" for the app you opened it with.

Rebuild after changing `index.html`:

```bash
sudo apt-get install aapt apksigner dalvik-exchange zipalign android-sdk-platform-23
```

```bash
android/build.sh
```

The signing key is `android/release.keystore` (not in git). Keep it safe: Android only
installs updates signed with the same key. Without it, users must uninstall before installing a new build.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/

This is an unofficial search view. Results and timing data belong to Pro Timing.
