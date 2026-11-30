#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
post=blog/what-limitless-could-look-like-on-your-tv
body=$(npx --yes marked@15.0.12 -i "$post.md")
{
  printf '%s\n' '<!doctype html>' '<html lang="en">' '<head>' '<meta charset="utf-8">' '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' '<title>What Limitless could look like on your TV</title>' '<meta name="description" content="Six TV dashboard concepts for Limitless, built around sleep, learning, and focus. These are design studies, not product screenshots.">' '<meta name="theme-color" content="#0c0c0a">' '<link rel="stylesheet" href="/style.css">' '</head>' '<body>' '<header class="top">' '  <a class="brand" href="/">Limitless<span class="dot" aria-hidden="true"></span></a>' '</header>' '<main class="tv-post">' '  <article>' '    <p class="mono eyebrow">Design notes <span class="chip vision">Vision</span></p>'
  printf '%s\n' "$body"
  printf '%s\n' '  </article>' '</main>' '<footer class="foot">' '  <p><a href="/">Back to Limitless</a></p>' '</footer>' '<script src="/tv-motion.js" defer></script>' '</body>' '</html>'
} > "$post.html"
