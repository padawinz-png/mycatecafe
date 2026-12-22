#!/usr/bin/env bash
# Builds a signed APK and puts it in dist/, where the in-app update button looks for it.
# Usage: scripts/release.sh 1.0.1 "What changed" "Another change"
set -euo pipefail
cd "$(dirname "$0")/.."
version=${1:?Give the new version, such as 1.0.1}; shift
[[ $version =~ ^[0-9]+\.[0-9]{1,2}\.[0-9]{1,2}$ ]] || { echo "The version must look like 1.0.1" >&2; exit 1; }
[[ $# -gt 0 ]] || { echo "Say what changed in at least one note" >&2; exit 1; }
[[ -f ${CATPUCCINO_KEYSTORE_PROPERTIES:-keystore.properties} ]] || { echo "Signing key not found. See README.md." >&2; exit 1; }
IFS=. read -r major minor patch <<<"$version"
code=$((10#$major * 10000 + 10#$minor * 100 + 10#$patch))
if [[ -f dist/latest.json ]]; then
  old=$(python3 -c 'import json; print(json.load(open("dist/latest.json"))["versionCode"])')
  (( code > old )) || { echo "Version $version is not newer than the published one" >&2; exit 1; }
fi
sed -i "s/^VERSION_NAME=.*/VERSION_NAME=$version/" gradle.properties
./gradlew assembleRelease --console=plain -q
mkdir -p dist
rm -f dist/*.apk
file=cat-puccino-club-$version.apk
cp app/build/outputs/apk/release/app-release.apk "dist/$file"
python3 - "$version" "$code" "dist/$file" "$@" <<'PY'
import hashlib, json, os, sys
version, code, path, *notes = sys.argv[1:]
data = open(path, "rb").read()
json.dump({"versionCode": int(code), "versionName": version, "file": os.path.basename(path), "size": len(data),
           "sha256": hashlib.sha256(data).hexdigest(), "notes": notes}, open("dist/latest.json", "w"), indent=2)
PY
cat dist/latest.json
