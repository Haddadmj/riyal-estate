#!/bin/sh
# Deploy or roll back the live stack to an image tag built by GitHub Actions.
#   vps/deploy.sh          -> newest version tag (git describe), e.g. 1.5.0
#   vps/deploy.sh 1.5.0    -> that release (rollback); sha-<commit> also works. Before 1.5.0 images have a v: v1.4.2
# Needs Tailscale on (ssh host vps-apps). Tags: https://github.com/Haddadmj/riyal-estate/pkgs/container/riyal
set -eu
TAG=${1:-$(git describe --tags --abbrev=0 | sed 's/^v//')}  # git tag v1.2.3 is image 1.2.3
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
