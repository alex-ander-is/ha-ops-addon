#!/usr/bin/with-contenv bashio
set -euo pipefail

mkdir -p /app

exec python3 /app/server.py
