#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
./build/node_modules/.bin/esbuild build/lab.js --bundle --minify --outfile=docs/check.js
for dir in post-quantum hashes curves; do
 echo "@noble/$dir"
 cat "build/node_modules/@noble/$dir/LICENSE"
 echo
done >docs/licenses.txt
