#!/usr/bin/env bash
# Disposable GitHub-hosted Linux runner only.
set -eu
[[ "$GITHUB_ACTIONS" == true && "$RUNNER_ENVIRONMENT" == github-hosted && "$ANDROID_SERIAL" == emulator-5554 ]]
test -c /dev/kvm
sudo chown "$USER" /dev/kvm
tools="$ANDROID_HOME/cmdline-tools/latest/bin"
pkg="system-images;android-$IMAGE"
yes 2>/dev/null | "$tools/sdkmanager" --channel=3 --install "$pkg" >build/sdk.log || { tail -c 1200 build/sdk.log; exit 1; }
yes 2>/dev/null | "$tools/sdkmanager" --channel=0 --install "emulator" "platform-tools" >>build/sdk.log
tail -c 480 build/sdk.log
export ANDROID_AVD_HOME="$HOME/.android/avd"
mkdir -p "$ANDROID_AVD_HOME"
echo no | "$tools/avdmanager" create avd -n sbqa -k "$pkg" --device pixel
mkdir -p build/evidence
if ! test -e "$ANDROID_AVD_HOME/sbqa.ini"; then
  ini=$(find "$HOME" -name sbqa.ini -print -quit)
  test -n "$ini"
  export ANDROID_AVD_HOME="$(dirname "$ini")"
fi
# The legacy Google APIs Android 10 image otherwise defaults to a 16 MiB
# VM heap on some runner images and system_server dies during package scans.
config="$ANDROID_AVD_HOME/sbqa.avd/config.ini"
if [[ "$IMAGE" == '29;google_apis;x86' ]]; then
  sed -i '/^vm.heapSize[ ]*=/d' "$config"
  echo "vm.heapSize=192" >> "$config"
fi
"$ANDROID_HOME/emulator/emulator" -list-avds
export PATH="$ANDROID_HOME/platform-tools:$PATH"
echo "$ANDROID_HOME/platform-tools" >> "$GITHUB_PATH"
adb start-server
ram="${AVD_RAM_MIB:-4096}"
# Keep older 32-bit x86 images below the 4 GiB guest address boundary.
if [[ "$IMAGE" == *';x86' && -z "${AVD_RAM_MIB:-}" ]]; then ram=3072; fi
case "$ram" in 2048|3072|4096|6144|8192) ;; *) exit 2 ;; esac
nohup "$ANDROID_HOME/emulator/emulator" -avd sbqa -port 5554 -no-window -no-metrics -no-snapshot -no-audio -no-boot-anim -gpu swiftshader -memory "$ram" -cores 2 -accel on -camera-front none -camera-back none >build/emulator.log 2>&1 </dev/null &
pid=$!
for i in {1..180}; do
  if ! kill -0 "$pid"; then break; fi
  if [[ "$(timeout 5 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == 1 ]]; then
    # Let the launcher and package scanner settle after first boot.
    adb shell input keyevent 82
    sleep 25
    adb shell getprop dalvik.vm.heapsize
    exit 0
  fi
  sleep 2
done
tail -50 build/emulator.log
exit 1
