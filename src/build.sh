#!/bin/sh
# Une las partes en index.html (orden importante).
cd "$(dirname "$0")" && cat p1.html p2.js p3.js p4.js p5.js p6.js p8.js p9.js p10.js p7.js > ../index.html && echo "index.html creado"
