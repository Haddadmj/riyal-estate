# Riyal Estate · عقارات

A bilingual (English / Arabic) property-trading board game set in Saudi cities, played with "play riyals". Buy lands, build, trade and auction, and play against computer players (easy / normal / hard), pass-and-play on one device, or in online rooms where friends join from their own phones with a room code.

Live: https://riyal.mhaddad.dev

## Features

- Full game rules: rent, houses and hotels, mortgages, Chance / Community cards, jail, auctions, trading between players.
- Computer players at three difficulty levels.
- Online rooms: the host creates a code (e.g. `HCM-377`), and friends join and take seats. The server runs the game: it checks every move, rolls the dice and plays the computers.
- House rules, game length (round limit or until bankruptcy) and presets on the setup screen.
- Admin page (`/admin`): see and delete open rooms, and set the game settings every player gets: game length choices, starting cash choices, default house rules and the quick-start presets.
- Installable app (PWA): works offline for pass-and-play, with pull-to-refresh in the installed app.
- Saved games, end-game summary, sound effects, animations.

## Technology

| Part | Built with |
|---|---|
| Game | Vanilla JavaScript, HTML and CSS (no framework, no bundler), Web Audio for sound. `game/build.py` (Python 3) joins the sources into one self-contained `index.html`. |
| Server | Node.js ≥ 18 and one dependency, [`ws`](https://github.com/websockets/ws). Serves the page and a WebSocket API (`/ws`) for rooms, presence and moves; the game's rules run there too. Data is a single JSON file (`docs.json`). |
| Browser adapter | `vps/shim.js`: provides the `window.claude.use('db' \| 'room')` API the game was first written against (on claude.ai), backed by the server's `/ws`. |
| App install | Web app manifest + service worker (network-first, offline fallback). |
| Deploy | Docker (`node:22-alpine`, read-only hardened container), Docker Compose, GitHub Actions → GitHub Container Registry, host nginx + Let's Encrypt. |

## Project layout

```
game/
  src/*.js      game source, joined in filename order into one { ... } block (all modules share scope)
    00_base.js    state, helpers, house rules
    10_core.js    rules, turn flow, computer players
    15_sfx.js     sound effects
    20_trade.js   auctions and trading
    30_ui.js      board, screens, presets, click handling
    35_anim.js    dice, token and money animations
    40_net.js     online rooms
    50_extras.js  end-game summary, save slots, phone zoom
    90_init.js    startup
  data.json     board squares, cards, icons
  shell.html    page template
  build.py      -> game/index.html (the claude.ai build)
vps/
  server.js     Node server: static files, /ws, /admin, /config.json, /healthz
  engine.src.js wrapper that runs the rules in game/src on the server; build_vps.py -> engine.js
  shim.js       browser adapter, inlined into the page
  build_vps.py  -> vps/public/index.html (game + adapter + install-app bits) and vps/engine.js
  public/       what the server serves (generated index.html, manifest, service worker, icons)
  test.js       server tests (npm test)
  Dockerfile, compose.yaml, deploy.sh, saudi-property-game.service
  HANDOFF.md    detailed guide for installing on a fresh VPS
```

`game/index.html`, `vps/public/index.html` and `vps/engine.js` are generated: edit `game/src/` (or `vps/shim.js`) and rebuild, never the HTML by hand.

## Run locally

Needs Node ≥ 18 and Python 3.

```bash
cd vps && npm ci && cd ..                                  # once: install the server dependency
python3 game/build.py && python3 vps/build_vps.py         # after any change in game/src or vps/shim.js
ADMIN_TOKEN=pick-a-password node vps/server.js            # http://localhost:8080
```

- Open http://localhost:8080. Pass-and-play works in one tab. For online rooms open a second tab: **Create or join an online room → Create room** in one, **Join** with the code in the other.
- Admin page: http://localhost:8080/admin, user `mohammad` (or `ADMIN_USER`), password = `ADMIN_TOKEN`. Without `ADMIN_TOKEN` the admin page is off.
- Health check: `curl localhost:8080/healthz` prints `ok`. Data is saved to `vps/data/docs.json`. Stop with Ctrl+C.
- Tests: `cd vps && npm test`.

### Server settings (environment variables)

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `8080` | HTTP port |
| `DATA_DIR` | `vps/data` | where `docs.json` is kept |
| `ADMIN_TOKEN` | empty (admin off) | admin page password |
| `ADMIN_USER` | `mohammad` | admin page user name |
| `ROOM_TTL_DAYS` | `30` | rooms untouched this long are removed (game settings are kept) |
| `MAX_ROOMS` | `2000` | cap on stored rooms |

## Deploy on a VPS

The server runs as a Docker container that listens only on `127.0.0.1:4042`. The host's nginx owns the domain and the HTTPS certificate and forwards to it, WebSocket included.

### Release flow (https://riyal.mhaddad.dev)

The live site runs as the stack `riyal` on the mhaddad.dev VPS. `deploy.sh` reaches it over SSH (`vps-apps`), so Tailscale must be on.

1. Rebuild after game changes: `python3 game/build.py && python3 vps/build_vps.py`.
2. Commit and `git push origin main`. GitHub Actions runs the server tests and pushes a test image `ghcr.io/haddadmj/riyal:sha-<commit>`. It is not deployed.
3. Release: `git tag v1.2.3 && git push origin v1.2.3` (always three numbers). The action pushes the image as `1.2.3` and `latest`.
4. When the action is green, run `vps/deploy.sh`. It deploys the newest version tag (or the one you name: `vps/deploy.sh 1.2.3`). It copies `compose.yaml`, writes `TAG=` into the stack's `.env`, pulls the image and restarts. If the tag doesn't exist, the pull fails and the running container stays as it is.
5. Roll back: `vps/deploy.sh 1.2.2` (`git tag` lists versions).
6. Check: `curl https://riyal.mhaddad.dev/healthz` prints `ok`.

On the server, the admin password is `ADMIN_TOKEN=` in `~/stacks/riyal/.env` (not in git). Room data and game settings are in `~/stacks/riyal/state/data/docs.json`.

### A new VPS

1. Point the domain's DNS at the VPS and install Docker and nginx.
2. Copy `vps/compose.yaml` to a folder on the server, then:
   ```bash
   mkdir -p state/data
   echo "ADMIN_TOKEN=$(openssl rand -hex 16)" > .env
   docker compose up -d
   curl -s 127.0.0.1:4042/healthz          # -> ok
   ```
3. Add an nginx site that forwards to `127.0.0.1:4042` with the WebSocket upgrade headers, then run `certbot --nginx -d your.domain`.

`vps/HANDOFF.md` has the full guide: nginx config, the systemd alternative without Docker, checks to run, and troubleshooting.
