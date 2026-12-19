#!/bin/sh
# Local test helper: clears the LOCAL dev database's rate-limit counters so repeated test runs can sign up again.
# Never point this at the live database.
cd "$(dirname "$0")/.." && WRANGLER_SEND_METRICS=false npx wrangler d1 execute mhos --local --command "DELETE FROM auth_limits; DELETE FROM ip_usage; DELETE FROM ai_usage;" >/dev/null && echo "local limits cleared"
