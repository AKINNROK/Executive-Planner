#!/bin/bash
set -e
VER="1.1.0"
echo "🔨 Building Executive Planner v${VER}..."

# Concat JS
cat src/js/01-core.js \
    src/js/02-nav.js \
    src/js/03-queue.js \
    src/js/04-tabs.js \
    src/js/05-export.js \
    src/js/06-settings.js \
    src/js/08-yearly.js \
    src/js/09-daily.js \
    src/js/10-habit.js \
    src/js/11-budget.js \
    src/js/12-projects.js \
    src/js/07-boot.js \
    > public/app.js

# Copy CSS
cp src/css/style.css public/style.css

# Generate simple SVG icons (placeholder)
if [ ! -f public/icon-192.png ]; then
  echo '<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192"><rect width="192" height="192" rx="32" fill="#2563eb"/><text x="96" y="120" text-anchor="middle" font-size="96">📅</text></svg>' > /tmp/icon-192.svg
  if command -v convert &>/dev/null; then
    convert /tmp/icon-192.svg public/icon-192.png 2>/dev/null || cp /tmp/icon-192.svg public/icon-192.svg
  fi
fi

echo "✅ Build complete → public/"
echo "   app.js  : $(wc -c < public/app.js | tr -d ' ') bytes"
echo "   style.css: $(wc -c < public/style.css | tr -d ' ') bytes"

# Create zip for deploy
cd public
zip -r ../executive-planner-v${VER}-app.zip . -x "*.DS_Store"
cd ..
zip -r executive-planner-v${VER}-src.zip src/ build.sh -x "*.DS_Store"

echo ""
echo "📦 executive-planner-v${VER}-app.zip  (deploy)"
echo "📦 executive-planner-v${VER}-src.zip  (source)"
echo ""
echo "⚠ ยังไม่ได้ทดสอบบน iPad จริง"
