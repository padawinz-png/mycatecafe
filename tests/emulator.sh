#!/usr/bin/env bash
# Runs on an Android emulator: installs the previous APK, plays, then updates to the new version with the in-app button
# and checks that the save survives. Usage: tests/emulator.sh <previous.apk or ""> <branch that holds the new dist/>
set -uo pipefail
cd "$(dirname "$0")/.."
old=$1 branch=$2 app=com.catpuccino.club out=shots
new=dist/$(python3 -c 'import json; print(json.load(open("dist/latest.json"))["file"])')
version=$(python3 -c 'import json; print(json.load(open("dist/latest.json"))["versionName"])')
mkdir -p $out
fail() { echo "FAIL: $1"; adb exec-out screencap -p > $out/fail.png; adb logcat -d | grep -E ' Game *:|FATAL|Fatal signal|catpuccino' | grep -v 'E Auth' | tail -60 | cut -c1-260; adb shell dumpsys activity activities | grep -m1 topResumed; exit 1; }
shot() { adb exec-out screencap -p > "$out/$1.png"; echo "shot $1"; }
waitlog() { for _ in $(seq "${2:-60}"); do adb logcat -d -s Game | grep -q "$1" && { echo "ok: $1"; return; }; sleep 1; done; fail "never logged: $1"; }
start() { adb logcat -c; adb shell am start -W -n $app/.MainActivity | grep -E 'Status|TotalTime'; }
# Taps the button with this exact label. Labels come from the accessibility tree, which also covers the web page.
tap() {
  local at
  for _ in $(seq 20); do
    adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1; adb pull /sdcard/ui.xml ui.xml > /dev/null 2>&1
    at=$(python3 - "$1" <<'PY'
import re, sys, xml.etree.ElementTree as E
try:
    for n in E.parse("ui.xml").iter("node"):
        if sys.argv[1].lower() in (n.get("text", "").strip().lower(), n.get("content-desc", "").strip().lower()):
            a, b, c, d = map(int, re.findall(r"\d+", n.get("bounds"))); print((a + c) // 2, (b + d) // 2); break
except Exception: pass
PY
)
    # Without a graphics chip an app can stall for a few seconds, and Android then puts a dialog on top. Report it and wait.
    if grep -qE "isn('|&apos;|’)t responding" ui.xml && [[ $1 != Wait ]]; then echo "WARNING: $(grep -oE '[^"]*isn[^"]*t responding' ui.xml | head -1)"; tap Wait; continue; fi
    [[ -n $at ]] && { adb shell input tap $at; echo "ok: tapped $1"; return; }
    sleep 1
  done
  adb shell uiautomator dump /sdcard/ui.xml; grep -oE '(text|content-desc|class)="[^"]+"' ui.xml | sort | uniq -c | head -60
  fail "no button called $1"
}
crashes() { adb logcat -d | grep -E "Page process ended|FATAL EXCEPTION|ERROR " | grep -v ' W ' && fail "crash or script error"; true; }

adb root; adb wait-for-device; sleep 2
adb shell settings put secure immersive_mode_confirmations confirmed # skip Android's one-time full screen tip
# The test machine has no graphics chip, so draw a quarter of the pixels. The layout stays the same.
adb shell wm size 540x1200; adb shell wm density 210
sleep 20 # let the system finish starting
if [[ -n $old ]]; then
  adb install "$old" || fail "install"
  adb shell appops set $app REQUEST_INSTALL_PACKAGES allow
  start; waitlog "Started" ; sleep 10; crashes; shot 1-first-start
  # Seed a save that updates from this branch, so the test never depends on main.
  adb shell am force-stop $app
  python3 - "$branch" > save.xml <<'PY'
import html, json, sys
items = [{"id": i, "x": x, "y": y} for i, x, y in [("counter", 0, 0), ("tableTeal", 2, 4), ("stoolYellow", 1, 4), ("sofa", 4, 2)]]
save = {"coins": 4321, "tips": {"start": 1}, "cats": {"0": {"room": "cafe", "love": 5}, "3": {"room": "cafe", "love": 0}}, "settings": {"branch": sys.argv[1]},
        "rooms": {"cafe": {"rows": 8, "wall": "mint", "floor": "lilac", "items": items}}}
print("<?xml version='1.0' encoding='utf-8' standalone='yes' ?>\n<map><string name=\"game\">" + html.escape(json.dumps(save)) + "</string></map>")
PY
  dir=/data/data/$app/shared_prefs
  adb push save.xml /data/local/tmp/save.xml > /dev/null
  adb shell "mkdir -p $dir; cp /data/local/tmp/save.xml $dir/save.xml; chown -R \$(stat -c %u:%g /data/data/$app) $dir; restorecon -R $dir"
  start; waitlog "Update: available"
  tap "Debug menu"; sleep 1; shot 2-debug
  tap "Update now"; waitlog "Update: ready"; sleep 3; shot 3-installer
  tap "Update"
  for _ in $(seq 60); do adb shell dumpsys package $app | grep -q "versionName=$version" && break; sleep 1; done
  adb shell dumpsys package $app | grep -q "versionName=$version" || fail "still on the old version"
  echo "ok: updated to $version"
  adb logcat -c; tap "Open"
else
  adb install "$new" || fail "install"
  start
fi
waitlog "Started $version"; sleep 8; crashes; shot 4-after
if [[ -n $old ]]; then
  adb shell input keyevent HOME; sleep 2
  adb shell cat /data/data/$app/shared_prefs/save.xml | grep -q 'mint' || fail "the save was lost"
  echo "ok: save kept"
  start; sleep 3
fi
tap "Edit"; sleep 3; shot 5-edit
tap "Done"; sleep 1
tap "Capsules"; sleep 3; shot 6-capsules; adb shell input keyevent BACK; sleep 1
tap "Expand"; sleep 4; shot 7-expand; crashes
echo "ALL GOOD"
