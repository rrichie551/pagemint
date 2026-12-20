#!/usr/bin/env sh
# Starts the production build with an in-memory database and the offline AI, for tests.
cd "$(dirname "$0")/../.next/standalone" || exit 1
export PORT="${PORT:-3100}" DATABASE_URL="${DATABASE_URL:-pglite://memory}" ALLOW_MOCK_AI=true AI_PROVIDER=mock \
  AUTH_SECRET="test-secret-0123456789-0123456789-abcdef" INSECURE_COOKIES=true DISABLE_RATE_LIMIT="${DISABLE_RATE_LIMIT:-true}" \
  NEXT_PUBLIC_APP_URL="http://localhost:${PORT:-3100}" HOSTNAME=127.0.0.1
exec node server.js
