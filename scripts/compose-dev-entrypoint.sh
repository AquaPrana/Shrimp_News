#!/bin/sh
set -eu

export DATABASE_URL="mysql://${DATABASE_USER}:${DATABASE_PASSWORD}@db:3306/${DATABASE_NAME}"

npx prisma db push
npx tsx scripts/seed-local-dev.ts
exec npm run dev -- --webpack --hostname 0.0.0.0
