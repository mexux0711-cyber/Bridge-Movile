#!/bin/bash
set -eu
umask 077
mode="${1:---local}"
case "$mode" in
  --local|--unsigned|--release) ;;
  *) echo "Usage: bash build.sh [--local|--unsigned|--release]" >&2; exit 2 ;;
esac
case "${OS:-}" in
  Windows_NT) export PYTHONUTF8=1; exec python build-windows.py "$mode" ;;
esac
# Keep signing credentials out of bootstrap, Node and Java compiler processes.
release_key="${BRIDGE_KEYSTORE:-}"
release_password="${KEY_PASS:-}"
unset KEY_PASS BRIDGE_KEYSTORE
if [[ "$mode" == --release && ! -f "$release_key" ]]; then
  echo "Set BRIDGE_KEYSTORE to the original key outside this checkout." >&2
  exit 1
fi
[[ -f bin/ecj.jar && -f app/assets/packages.zip ]] || { echo "Run python3 bootstrap.py first." >&2; exit 1; }
export PATH="$PWD/bin/android-15:$PATH"
node beta9.cjs
node changes/manifest-worker.cjs
# Avoid including stale classes after a package rename.
mkdir -p build/classes build/dex
find build/classes -type f -name '*.class' -delete
find build/dex -type f -name '*.dex' -delete
java -jar bin/ecj.jar -proc:none -nowarn -1.8 -bootclasspath bin/api.jar:bin/android-15/core-lambda-stubs.jar -d build/classes app/*.java
d8 --min-api 26 --lib bin/api.jar --output build/dex $(find build/classes -name '*.class')
manifest=$(python3 installation/package.py manifest "${mode#--}")
aapt package -f -M "$manifest" -I bin/api.jar -S app/res -A app/assets -F build/base.apk
(cd build/dex; zip -q ../base.apk classes.dex)
zipalign -f 4 build/base.apk build/aligned.apk
zipalign -c 4 build/aligned.apk
if [[ "$mode" == --release ]]; then
  export BRIDGE_KEYSTORE="$release_key" KEY_PASS="$release_password"
fi
python3 installation/package.py finish "${mode#--}" build/aligned.apk
