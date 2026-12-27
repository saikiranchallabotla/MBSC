#!/bin/sh
# Makes the trial copy (no server needed) in the folder given as $1, with the projects of the live website
set -e
cd "$(dirname "$0")/.." && mkdir -p "$1/photos" && cp -r public/* preview/preview.js "$1"/
curl -sf https://mbscconstructions.com/api/site > "$1/site.json"
(printf 'window.previewData = '; cat "$1/site.json"; echo ';') > "$1/data.js"
grep -oE '[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}' "$1/site.json" | sort -u | while read -r id; do
  curl -sf "https://mbscconstructions.com/api/photo/$id" -o "$1/photos/$id.jpg" || rm -f "$1/photos/$id.jpg" # project ids are not photos
done
rm "$1/site.json"
sed -i 's|<script src="site.js">|<script src="data.js"></script>\n<script src="preview.js"></script>\n&|' "$1/index.html"
