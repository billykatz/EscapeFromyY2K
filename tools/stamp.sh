#!/bin/sh
# Run before each push. Gives every file a new version so browsers never mix old and new ones.
cd "$(dirname "$0")/.." && V=$(date +%m%d%H%M%S)
sed -i.bak -E "s/((src|href)=\"[^\"?]+\.(js|css))(\?v=[0-9]+)?\"/\1?v=$V\"/g" index.html control/index.html print/index.html && rm -f *.bak control/*.bak print/*.bak
