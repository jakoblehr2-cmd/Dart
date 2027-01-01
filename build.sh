#!/bin/sh
# Baut aus src/page.html + src/*.js die eigenständige index.html und das Artifact-Fragment dist/artifact.html
set -e
cd "$(dirname "$0")"
mkdir -p dist
{ sed '/<script src="vision.js"><\/script>/,$d' src/page.html; printf '<script>\n'; cat src/vision.js src/qrcode.js src/net.js src/finish.js src/camera.js src/app.js; printf '</script>\n'; } > dist/artifact.html
{ printf '<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">\n<meta name="apple-mobile-web-app-title" content="Dart">\n<meta name="theme-color" content="#0d7741">\n<link rel="apple-touch-icon" href="icon.png">\n<link rel="icon" href="icon.png">\n'
  sed -n '1,/^<\/style>/p' dist/artifact.html; printf '</head>\n<body>\n'; sed '1,/^<\/style>/d' dist/artifact.html; printf '</body>\n</html>\n'; } > index.html
