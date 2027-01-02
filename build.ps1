$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$tools="$env:ANDROID_HOME/build-tools/34.0.0"
$android="$env:ANDROID_HOME/platforms/android-34/android.jar"
$env:Path="$env:JAVA_HOME/bin;$tools;$env:Path"
if(!$env:SPROUT_PASS -or !$env:SPROUT_KEY){throw 'Missing SPROUT_PASS / SPROUT_KEY'}
function CheckBuild {if($LASTEXITCODE){throw "Build failed: $LASTEXITCODE"}}
New-Item -ItemType Directory -Force build,build/classes | Out-Null
aapt2 compile --dir res -o build/res.zip
CheckBuild
aapt2 link -I $android --manifest AndroidManifest.xml -A assets --java build -o build/base.apk build/res.zip
CheckBuild
javac -encoding UTF-8 -source 8 -target 8 -classpath $android -d build/classes src/SproutWidget.java src/Main.java src/Reminder.java build/io/github/ian370752/dailysprout/R.java
CheckBuild
jar cf build/classes.jar -C build/classes .
CheckBuild
d8 --lib $android --min-api 26 --output build build/classes.jar
CheckBuild
Push-Location build
try {
 jar uf base.apk classes.dex
 CheckBuild
 zipalign -f 4 base.apk aligned.apk
 CheckBuild
 apksigner sign --ks $env:SPROUT_KEY --ks-pass env:SPROUT_PASS --out DailySprout-v1.6.11.apk aligned.apk
 CheckBuild
 apksigner verify --verbose --print-certs DailySprout-v1.6.11.apk
 CheckBuild
} finally {Pop-Location}

