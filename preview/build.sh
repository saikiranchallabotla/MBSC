#!/bin/sh
# Makes the trial copy (no server needed) in the folder given as $1
mkdir -p "$1"; cd "$(dirname "$0")/.." && cp -r public/* preview/*.js preview/looks.css "$1"/ && sed -i 's|<script src="site.js">|<script src="preview.js"></script>\n&|; s|<script src="motion.js"></script>|&\n<script src="looks.js"></script>|; s|<link rel="stylesheet" href="site.css">|&\n<link rel="stylesheet" href="looks.css">|' "$1/index.html"
