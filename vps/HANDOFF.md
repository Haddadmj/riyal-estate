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
| `package.json`, `package-lock.json` | One dependency: `ws` |
| `shim.js` | Readable copy of the browser adapter (already inlined in `index.html`) |
| `Dockerfile`, `docker-compose.yml`, `Caddyfile` | **Recommended** deploy: Node app plus Caddy for automatic HTTPS and WebSocket proxying |
| `saudi-property-game.service` | Alternative: systemd unit for running Node directly behind nginx |
| `build_vps.py` | Used only on the build machine to regenerate `public/index.html`; not needed on the VPS |

## Before you start: confirm with the user

1. **Domain name** (e.g. `game.example.com`). Its DNS A/AAAA record must already point at this VPS. Check with `dig +short <domain>` and compare it with `curl -4 -s ifconfig.me`. Without a domain, you can serve plain HTTP on the server's IP for testing only. Phones work, but use HTTPS for real use.
2. **Ports 80 and 443** must be free. Check with `ss -ltnp | grep -E ':80 |:443 '`. If nginx, Apache or another proxy already owns them, use Option B or add a site to the existing proxy instead of starting Caddy. Do not stop someone else's web server without asking.
3. Whether Docker is acceptable. If Docker isn't installed, ask before installing it.

## Option A: Docker + Caddy (recommended)

```bash
# 1. Put the bundle in place
sudo mkdir -p /opt && cd /opt
sudo unzip ~/saudi_property_game_vps.zip     # creates /opt/saudi-property-game
cd /opt/saudi-property-game

# 2. Set the domain
sudo sed -i 's/game.example.com/YOUR.DOMAIN/' Caddyfile

# 3. Build and start
sudo docker compose up -d --build
sudo docker compose ps
sudo docker compose logs -f --tail=50     # Caddy should report obtaining a certificate
```

- Game data (room state) lives in the Docker volume `game-data`, at `/data/docs.json` inside the container. Certificates live in `caddy-data`.
- Open the firewall if one is active: `sudo ufw allow 80,443/tcp`. Also check the cloud provider's security group.

## Option B: systemd + an existing nginx

```bash
sudo useradd --system --home /opt/saudi-property-game --shell /usr/sbin/nologin spg || true
sudo mkdir -p /opt/saudi-property-game /var/lib/saudi-property-game
sudo cp -r server.js package.json package-lock.json public /opt/saudi-property-game/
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
  - `set {path,data}`, `get {path}`, `sub {path}` (pushes `{t:'doc',sub,data}`), `csub {path}` (pushes `{t:'col',sub,changes:[{type,id,data}]}`), `unsub {sub}`
  - `join {room}`, `pres {room,data}` (presence, at most 4 KB), `leave {room}`; the server pushes `{t:'peers',room,peers:[{id,presence}]}`
  - `roll {room}` → `ack {seq,d:[1-6,1-6]}`: server dice from `crypto.randomInt`, appended to the room's roll log with an increasing `seq`. `dice {room,seq}` → `ack {seq,d}` looks up a past roll (`err not-found` if unknown or pruned). Both answer `err not-joined` unless this socket has joined `room`.
- Allowed document paths: `rooms/<CODE>` (the whole game state, about 20–60 KB) and `rooms/<CODE>/claims/<deviceId>` (seat claims). Anything else is rejected.
- State is kept in memory and written to `DATA_DIR/docs.json`, debounced and atomic (via a temp file plus rename). Roll logs live there too, under `dice/<room>` (last 500 rolls per room; not reachable through `set`/`get`). Rooms untouched for `ROOM_TTL_DAYS` (default 30) are pruned at startup.
- Limits: 512 KB per message, about 60 messages per 15 s per connection (bursting to 120), and dead sockets are pinged and dropped.
- Environment variables: `PORT` (8080), `DATA_DIR`, `ROOM_TTL_DAYS`.

## Security notes, to tell the user

- There are **no accounts**. Anyone who can reach the site can create rooms, and anyone who knows a room code can join and play in it. That's fine for friends. To restrict access, add HTTP basic auth in Caddy (`basic_auth` with a hashed password from `caddy hash-password`) or nginx (`auth_basic`); it covers `/ws` too.
- In online rooms on this server, dice come from the server: the acting device asks for a roll, stores its `seq` in the game state, and every other device checks the dice against the server's roll log, showing "Dice not from server" in the game log on a mismatch, a missing or reused `seq`, or a local fallback roll (used when the server doesn't answer within 4 s). This catches forged dice, but a cheater could still request several rolls and keep the best one, and the rest of the game state is still written by players' devices, so it is cheat‑resistant, not cheat‑proof. Pass‑and‑play and the claude.ai version roll on the device, and the "nearest utility" card's dice are always rolled on the device.
- Run as non‑root, as both the Dockerfile and the systemd unit already do. Keep the OS and Node updated.

## Install as app

The VPS page is installable (phones and desktop) and opens offline for pass‑and‑play. Online rooms still need the network.

- Files in `public/`: `manifest.webmanifest`, `sw.js` (service worker), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`. `build_vps.py` adds the manifest/icon/meta tags, the service‑worker registration and the install button to `index.html` (the claude.ai build gets none of this).
- **Needs HTTPS** (or `localhost`): browsers only register service workers and offer install on a secure origin. Plain HTTP on the server's IP plays fine but can't be installed.
- Android/desktop Chrome and Edge: an **Install app · ثبّت التطبيق** button appears in the header when the browser offers installation. iOS Safari: a small hint says Share → Add to Home Screen (tap it to hide).
- `sw.js` fetches the page and files from the network first, so updates arrive on the next online load; the cached copy is used only offline. `/ws` and `/healthz` are never cached.
- Icon source: `icons/icon.svg`. After changing it, run `print/.venv/bin/python vps/make_icons.py` from the repo root.

## Backups and updates

- **Backup:** copy `docs.json` from `DATA_DIR`. For Docker: `docker compose cp game:/data/docs.json ./docs-backup.json`.
- **Update the game:** replace `public/index.html` with a new build, then `docker compose up -d --build`, or `systemctl restart saudi-property-game`. Saved rooms survive. Players' in‑browser pass‑and‑play saves live in each browser's localStorage and are unaffected.

## Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| "Online rooms aren't available" | `/ws` is not reachable. Check the proxy's WebSocket upgrade headers (nginx), check that the page is on `https://` with the socket on `wss://`, and check the firewall |
| Caddy fails to get a certificate | DNS doesn't point at this VPS yet, or port 80 is blocked or already in use |
| Players out of sync after the server restarts | Everyone reloads the page. They rejoin their seats automatically (seats are remembered per browser) |
| `EACCES` writing `docs.json` | `DATA_DIR` is not owned by the service user (`spg` for systemd, `node` in Docker) |

When you're done, report back to the user with the URL, which option you used, where the data lives, and how to back it up.
