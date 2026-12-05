#!/bin/sh
set -e

echo "Waiting for database to be ready..."
sleep 3

echo "Pushing Prisma schema to database..."
./node_modules/.bin/prisma db push --skip-generate --accept-data-loss

echo "Starting RayyanCart Next.js Application on port 3000..."
exec node server.js
