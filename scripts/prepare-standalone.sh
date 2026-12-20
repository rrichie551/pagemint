#!/usr/bin/env sh
# Copies the files Next's standalone output doesn't include by itself.
set -e
cp -r public .next/standalone/
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/
cp -r drizzle assets .next/standalone/
