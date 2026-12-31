#!/bin/bash
set -e
cd "$(dirname "$0")"
# Finder may launch Terminal without Homebrew on PATH.
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:/opt/homebrew/opt/node@22/bin"

echo '地球 Online · 广工六校区漫游'
if ! command -v node >/dev/null || ! command -v npm >/dev/null ||
   ! node -e 'const [major,minor]=process.versions.node.split(".").map(Number);process.exit(major<22||major===22&&minor<13||major===23&&minor<4?1:0)'; then
  echo '请先安装 Node.js 22.13+ 或 24 LTS（含 npm）。' >&2
  exit 1
fi
if ! npm ls --depth=0 --include=dev >/dev/null 2>&1; then
  echo '正在安装项目依赖…'
  npm install --include=dev --no-audit --no-fund
fi
node tools/build.mjs --if-needed
exec node tools/serve.mjs --lan "$@"
