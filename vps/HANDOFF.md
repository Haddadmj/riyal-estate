# Handoff: install the Riyal Estate game on a VPS

You are a Claude Code session on the user's VPS. Your job is to deploy this game so it is reachable over HTTPS at the user's domain, with online multiplayer rooms working. Everything you need is in this folder (`saudi-property-game/`, delivered as `saudi_property_game_vps.zip`). Read this file fully before running anything.

## What this is

- A bilingual (English / Arabic) Monopoly‑style board game themed on Saudi cities, played with "play riyals". It is one self‑contained web page: `public/index.html`. Fonts load from Google Fonts; nothing else loads from outside.
- Two ways to play:
  - **Pass‑and‑play** on one device. Needs only static hosting.
  - **Online rooms**: one player creates a room code (e.g. `HCM-377`) and friends join from their own phones. Needs the bundled Node server (`server.js`), which provides a WebSocket at `/ws`.
- The game was originally built for claude.ai, where the platform supplies `window.claude.use('db' | 'room')`. On the VPS, `public/index.html` already contains a small adapter (`shim.js`, inlined at the top of the page) that implements the same API against this server's `/ws`. **Do not edit `public/index.html` by hand.** It is a generated build; see "Updating" below.

## Files

| File | Purpose |
|---|---|
| `public/index.html` | The game, with the self‑hosting adapter already inlined |
| `server.js` | Node ≥ 18 server: serves `public/`, `GET /healthz`, and the WebSocket API at `/ws` (rooms, presence, saved room state) |
| `engine.js` | The game's rules for the server (generated; edit `engine.src.js` or `game/src`) |
| `package.json`, `package-lock.json` | One dependency: `ws` |
| `shim.js` | Readable copy of the browser adapter (already inlined in `index.html`) |
| `Dockerfile`, `compose.yaml`, `.dockerignore` | **Recommended** deploy: hardened container on `127.0.0.1:4042`, behind the host's nginx |
| `saudi-property-game.service` | Alternative: systemd unit for running Node directly behind nginx |
| `build_vps.py` | Used only on the build machine to regenerate `public/index.html` and `engine.js`; not needed on the VPS |

## Before you start: confirm with the user

1. **Domain name** (e.g. `game.example.com`). Its DNS A/AAAA record must already point at this VPS. Check with `dig +short <domain>` and compare it with `curl -4 -s ifconfig.me`. Without a domain, you can serve plain HTTP on the server's IP for testing only. Phones work, but use HTTPS for real use.
2. **Ports 80 and 443** must be free. Check with `ss -ltnp | grep -E ':80 |:443 '`. If nginx, Apache or another proxy already owns them, add a site to that proxy (the nginx site in Option B shows the WebSocket headers needed). Do not stop someone else's web server without asking.
3. Whether Docker is acceptable. If Docker isn't installed, ask before installing it.

## Option A: Docker behind the host's nginx (recommended)

`compose.yaml` runs the game in a hardened container (read-only filesystem, no capabilities, 512 MB limit) that listens only on `127.0.0.1:4042`. Room data is bind-mounted from `./state/data` next to `compose.yaml`. The host's nginx owns the domain and the certificate; use the nginx site from Option B with `proxy_pass http://127.0.0.1:4042;`, then run certbot.

```bash
cd <folder containing compose.yaml>
mkdir -p state/data
docker compose up -d --build
docker compose ps        # should say (healthy)
curl -s 127.0.0.1:4042/healthz   # -> ok
```

To test on another port first: `HOST_PORT=39999 docker compose up -d --build`.

## Option B: systemd + an existing nginx

```bash
sudo useradd --system --home /opt/saudi-property-game --shell /usr/sbin/nologin spg || true
sudo mkdir -p /opt/saudi-property-game /var/lib/saudi-property-game
sudo cp -r server.js engine.js package.json package-lock.json public /opt/saudi-property-game/
cd /opt/saudi-property-game && sudo npm ci --omit=dev
sudo chown -R spg:spg /opt/saudi-property-game /var/lib/saudi-property-game
sudo cp saudi-property-game.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now saudi-property-game
curl -s localhost:8080/healthz      # -> ok
```

Node ≥ 18 is required (`node -v`). If it's missing, install Node 20 LTS (NodeSource or the distro package) after asking the user.

nginx site. WebSockets need the upgrade headers; this is the usual cause of "online rooms not available":

```nginx
server {
    server_name YOUR.DOMAIN;
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 3600s;
    }
    listen 80;
}
```

Then `sudo nginx -t && sudo systemctl reload nginx && sudo certbot --nginx -d YOUR.DOMAIN` for HTTPS.

## Verify (do all of these)

1. `curl -s https://YOUR.DOMAIN/healthz` prints `ok`.
2. `curl -sI https://YOUR.DOMAIN/` returns `200` with `content-type: text/html`.
3. WebSocket round trip, from any machine with Node:
   ```bash
   node -e "const W=require('ws');const w=new W('wss://YOUR.DOMAIN/ws');w.on('open',()=>w.send(JSON.stringify({t:'get',id:1,path:'rooms/TEST-001'})));w.on('message',m=>{console.log(String(m));process.exit(0)})"
   ```
   Expected output: `{"t":"ack","id":1,"data":null}`. You can also run it on the VPS: `cd /opt/saudi-property-game && node -e ...` with `ws://127.0.0.1:8080/ws`.
4. Ask the user to open the site in two browsers or phones:
   - **Online → Create room** on one, then **Online → Join** with the code and a name on the other.
   - The lobby should show both players. Then **Start game** and play a few turns.
   - The header pill shows "2 online".

## How the server works (for maintenance)

- WebSocket `/ws`, JSON messages, with replies `{t:'ack'|'err', id}`:
  - `get {path}`, `sub {path}` (pushes `{t:'doc',sub,data}`), `unsub {sub}`
  - `join {room}`, `pres {room,data}` (presence, at most 4 KB), `leave {room}`; the server pushes `{t:'peers',room,peers:[{id,presence}]}`
  - `act {code,x,seq,arg}`: a move. `x` is the button's name (`roll`, `buy`, `end`, `b6` = build on square 6, `aub50` = bid 50, `trgo` = offer the trade in `arg`...), `seq` the state it was made on. Also `create`, `claim` (take a seat), `look` (token / colour), `leave`, `netstart`, `netcpu<seat>`, `netplay<seat>`, `undo`. Answers: `ack`, or `err` with `stale` (the game has moved on), `refused` (against the rules or not this device's move), `not-found`, `full`, `permission-denied`.
- **The server runs the game.** `engine.js` holds the rules, generated by `build_vps.py` from `engine.src.js` and the page's own `game/src/00_base.js`, `10_core.js` and `20_trade.js`, so page and server never differ. It rolls the dice, shuffles the cards, plays the computers, ends a bidding turn after 16.5 s, lets the computer play for someone who is gone for `AWAY_MS`, and picks a new host. A game pauses while nobody seated is connected. The only readable path is `rooms/<CODE>`, and no path can be written. At most `MAX_ROOMS` (2000) rooms (`err full`).
- Players are not sent the order of the card decks or the computers' bidding limits. A device proves its id with `hello {dev,tok}`; the first token seen for an id owns it. A room deleted from `/admin` leaves a tombstone, so its code is not used again.
- State is kept in memory and written to `DATA_DIR/docs.json`, at most every 800 ms and atomically (temp file plus rename), and once more on SIGTERM/SIGINT before exiting. An unreadable `docs.json` at startup is renamed to `docs.json.bad-<time>` and the server starts empty. Rooms untouched for `ROOM_TTL_DAYS` (default 30) are pruned at startup and then hourly.
- Limits: 16 KB per message, about 300 messages per 15 s per connection (bursting to 600; over that `err rate-limited` with the request's id), and dead sockets are pinged and dropped.
- Environment variables: `PORT` (8080), `DATA_DIR`, `ROOM_TTL_DAYS`, `MAX_ROOMS`, `AWAY_MS` (60000).

## Security notes, to tell the user

- There are **no accounts**. Anyone who can reach the site can create rooms, and anyone who knows a room code can join and play in it. That's fine for friends. To restrict access, add HTTP basic auth in nginx (`auth_basic`); it covers `/ws` too.
- In online rooms on this server, players' devices only send moves; the server checks each one and keeps the only copy of the game, so a changed client cannot give itself money, land or dice. Still possible: players who agree to help each other, one person playing several seats, and, for someone with the room code, taking the seat of a player who is disconnected. Pass-and-play and the claude.ai version run on the players' own devices and are not protected.
- Run as non‑root, as both the Dockerfile and the systemd unit already do. Keep the OS and Node updated.

## Install as app

The VPS page is installable (phones and desktop) and opens offline for pass‑and‑play. Online rooms still need the network.

- Files in `public/`: `manifest.webmanifest`, `sw.js` (service worker), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`. `build_vps.py` adds the manifest/icon/meta tags, the service‑worker registration and the install button to `index.html` (the claude.ai build gets none of this).
- **Needs HTTPS** (or `localhost`): browsers only register service workers and offer install on a secure origin. Plain HTTP on the server's IP plays fine but can't be installed.
- Android/desktop Chrome and Edge: an **Install app · ثبّت التطبيق** button appears in the header when the browser offers installation. iOS Safari: a small hint says Share → Add to Home Screen (tap it to hide).
- `sw.js` fetches the page and files from the network first, so updates arrive on the next online load; the cached copy is used only offline. `/ws` and `/healthz` are never cached.
- Icon source: `icons/icon.svg`. After changing it, run `print/.venv/bin/python vps/make_icons.py` from the repo root.

## Backups and updates

- **Backup:** copy `docs.json` from `DATA_DIR`. For Docker it is `state/data/docs.json` next to `compose.yaml`.
- **Update the game:** replace `public/index.html` and `engine.js` with a new build, then `docker compose up -d --build`, or `systemctl restart saudi-property-game`. Saved rooms survive. Players' in‑browser pass‑and‑play saves live in each browser's localStorage and are unaffected.

## Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| "Online rooms aren't available" | `/ws` is not reachable. Check the proxy's WebSocket upgrade headers (nginx), check that the page is on `https://` with the socket on `wss://`, and check the firewall |
| certbot fails to get a certificate | DNS doesn't point at this VPS yet, or port 80 is blocked |
| Players out of sync after the server restarts | Everyone reloads the page. They rejoin their seats automatically (seats are remembered per browser) |
| `EACCES` writing `docs.json` | `DATA_DIR` is not owned by the service user (`spg` for systemd, `node` in Docker) |

When you're done, report back to the user with the URL, which option you used, where the data lives, and how to back it up.
