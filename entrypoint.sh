#!/bin/sh
set -e

echo "Waiting for database to be ready..."
sleep 2

if [ -d "./prisma/migrations" ] && [ "$(ls -A ./prisma/migrations 2>/dev/null)" ]; then
  echo "Running Prisma migrations (migrate deploy)..."
  ./node_modules/.bin/prisma migrate deploy
else
  echo "Pushing Prisma schema safely (without --accept-data-loss)..."
  ./node_modules/.bin/prisma db push --skip-generate
fi

echo "Starting RayyanCart Next.js Application on port 3000..."
exec node server.js
