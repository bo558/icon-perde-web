#!/usr/bin/env bash
# Siteyi derleyip GitHub Pages'in yayınladığı gh-pages dalına gönderir.
set -euo pipefail
cd "$(dirname "$0")"
npm run build
url=$(git remote get-url origin)
ad=$(git config user.name); eposta=$(git config user.email)
touch dist/.nojekyll
cd dist
git init -q -b gh-pages
git -c core.autocrlf=false add -A
git -c user.name="$ad" -c user.email="$eposta" commit -q -m "Yayın"
git push -q -f "$url" gh-pages
rm -rf .git
