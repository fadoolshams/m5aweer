#!/bin/sh
# Build wrapper: the hosting build runner appends its own flags to this command,
# so keep the real build in a script instead of a package.json script that would
# re-invoke itself (that recursion was what broke the previous deployments).
set -e
cd apps/web && bun run build
