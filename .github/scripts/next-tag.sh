#!/usr/bin/env bash
# Prints the next version tag for HEAD, or nothing when no release is due.
set -euo pipefail

last=$(git tag --list 'v*' --merged HEAD --sort=-v:refname |
  sed -nE '/^v[0-9]+\.[0-9]+\.[0-9]+$/p' |
  sed -n 1p)

if [[ -z $last ]]; then
  echo "v$(node -p "require('./package.json').version")"
  exit 0
fi

subjects=$(git log "$last..HEAD" --format=%s)
messages=$(git log "$last..HEAD" --format=%B)

IFS=. read -r major minor patch <<<"${last#v}"

if grep -qE '^[a-z]+(\([^)]*\))?!:' <<<"$subjects" ||
  grep -qE '^BREAKING[ -]CHANGE:' <<<"$messages"; then
  echo "v$((major + 1)).0.0"
elif grep -qE '^feat(\([^)]*\))?:' <<<"$subjects"; then
  echo "v$major.$((minor + 1)).0"
elif grep -qE '^(fix|perf)(\([^)]*\))?:' <<<"$subjects"; then
  echo "v$major.$minor.$((patch + 1))"
fi
