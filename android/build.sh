#!/bin/bash
set -eu
S=${SDK_DIR:-/tmp/sdk}
B="$S/android-15"
D=$(mktemp -d)
mkdir -p "$D/res/drawable" "$D/classes"
cp web/icon.png "$D/res/drawable/"
java -jar "$S/ecj.jar" -8 -proc:none -cp "$S/api21.jar" -d "$D/classes" android/Main.java
"$B/d8" --min-api 26 --lib "$S/android.jar" --output "$D" "$D"/classes/cl/sabe/trivia/*.class
"$B/aapt" package -f -M android/AndroidManifest.xml -S "$D/res" -I "$S/android.jar" -A web -F "$D/raw.apk"
(cd "$D"; zip -q raw.apk classes.dex)
"$B/zipalign" -f 4 "$D/raw.apk" "$D/aligned.apk"
if [ ! -e "$S/test.keystore" ]; then
 keytool -genkeypair -alias nexo -keyalg RSA -keysize 2048 -validity 3650 -keystore "$S/test.keystore" -storepass android -dname CN=Test
fi
"$B/apksigner" sign --ks "$S/test.keystore" --ks-pass pass:android --out dist/sabe.apk "$D/aligned.apk"
"$B/apksigner" verify --verbose dist/sabe.apk
