#!/bin/sh
# Deploy or roll back the live stack to an image tag built by GitHub Actions.
#   vps/deploy.sh               -> sha-<current HEAD>
#   vps/deploy.sh sha-1a2b3c4   -> that build (rollback)
# Needs Tailscale on (ssh host vps-apps). Tags: https://github.com/Haddadmj/riyal-estate/pkgs/container/riyal
set -eu
TAG=${1:-sha-$(git rev-parse --short=7 HEAD)}
cd "$(dirname "$0")"
scp -q compose.yaml vps-apps:stacks/riyal/compose.yaml
ssh vps-apps TAG="$TAG" sh -s <<'REMOTE'
set -eu
export XDG_RUNTIME_DIR=/run/user/$(id -u) DOCKER_HOST=unix:///run/user/$(id -u)/docker.sock
cd ~/stacks/riyal
grep -v '^TAG=' .env > .env.new || true; echo "TAG=$TAG" >> .env.new; mv .env.new .env
docker compose pull            # fails (and changes nothing running) if the tag doesn't exist
docker compose up -d
docker compose ps
REMOTE
curl -fsS --retry 10 --retry-all-errors --retry-delay 2 https://riyal.mhaddad.dev/healthz && echo " · riyal now on $TAG"
