#!/usr/bin/env bash
# Builds downloads/results-search.apk from index.html with the Android build
# tools packaged by Ubuntu/Debian:
#   sudo apt-get install aapt apksigner dalvik-exchange zipalign android-sdk-platform-23
# Signing key: android/release.keystore (created on first build, kept out of git).
# Keep that file: Android only installs updates signed with the same key.
set -euo pipefail
cd "$(dirname "$0")"
SDK=${ANDROID_SDK:-/usr/lib/android-sdk}
TOOLS=$SDK/build-tools/debian
JAR=$SDK/platforms/android-23/android.jar
KS=${KEYSTORE:-release.keystore}
PASS=${KEYSTORE_PASS:-resultssearch}
OUT=../downloads/results-search.apk

rm -rf build && mkdir -p build/gen build/classes build/assets/www/icons
cp ../index.html build/assets/www/index.html
cp ../icons/icon.svg build/assets/www/icons/icon.svg

"$TOOLS/aapt" package -f -0 arsc -M AndroidManifest.xml -S res -A build/assets -I "$JAR" \
  -J build/gen -F build/unsigned.apk
javac -nowarn -Xlint:-options -source 8 -target 8 -encoding UTF-8 -bootclasspath "$JAR" \
  -d build/classes $(find src build/gen -name '*.java')
"$TOOLS/dx" --dex --min-sdk-version=23 --output=build/classes.dex build/classes
(cd build && "$TOOLS/aapt" add -f unsigned.apk classes.dex >/dev/null)
"$TOOLS/zipalign" -f -p 4 build/unsigned.apk build/aligned.apk

if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -storepass "$PASS" -keypass "$PASS" -alias release \
    -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Results Search" >/dev/null 2>&1
fi
"$TOOLS/apksigner" sign --ks "$KS" --ks-pass "pass:$PASS" --ks-key-alias release --out "$OUT" build/aligned.apk
rm -f "$OUT.idsig"
"$TOOLS/apksigner" verify --min-sdk-version 23 "$OUT"
echo "Built $OUT ($(du -h "$OUT" | cut -f1))"
