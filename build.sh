#!/bin/bash
set -eu
umask 077
if [[ -z "${KEY_PASS:-}" ]]; then
  read -rsp "Contraseña de la clave local (6 caracteres como mínimo) " KEY_PASS
  echo
fi
if (( ${#KEY_PASS} < 6 )); then echo "Contraseña demasiado corta" >&2; exit 1; fi
export KEY_PASS
[[ -f bin/ecj.jar && -f app/assets/packages.zip ]] || { echo "Ejecuta python3 bootstrap.py primero." >&2; exit 1; }
export PATH="$PWD/bin/android-15:$PATH"
mkdir -p build/classes build/dex
java -jar bin/ecj.jar -proc:none -nowarn -1.8 -bootclasspath bin/api.jar:bin/android-15/core-lambda-stubs.jar -d build/classes app/*.java
d8 --min-api 26 --lib bin/api.jar --output build/dex $(find build/classes -name '*.class')
aapt package -f -M app/AndroidManifest.xml -I bin/api.jar -S app/res -A app/assets -F build/base.apk
(cd build/dex; zip -q ../base.apk classes.dex)
zipalign -f 4 build/base.apk build/aligned.apk
if [ ! -f sign.p12 ]; then
 keytool -genkeypair -storepass:env KEY_PASS -keystore sign.p12 -alias mobile -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Bridge Mobile Unofficial Test"
fi
apksigner sign --ks sign.p12 --ks-pass env:KEY_PASS --out BridgeMobile-beta5.apk build/aligned.apk
apksigner verify --verbose BridgeMobile-beta5.apk
