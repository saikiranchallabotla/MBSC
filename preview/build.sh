#!/bin/sh
# Makes the trial copy (no server needed) in the folder given as $1
mkdir -p "$1"; cd "$(dirname "$0")/.." && cp -r public/* preview/preview.js "$1"/ && sed -i 's|<script src="site.js">|<script src="preview.js"></script>\n&|' "$1/index.html"
