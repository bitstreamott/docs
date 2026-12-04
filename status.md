# Project status

Last checked against the code and the QA reports on 2026-11-28. When a page in these docs describes something on the "Coming next" list, it says so at the top.

## Done and tested

The full end-to-end suite (`tests/e2e`) passes against a real Ubuntu 24.04 server installed with `deploy/bs-provision.sh --role both`, including a 30 minute soak test with 30 viewers and repeated restarts, with no memory or slot leaks.

| Part | What works |
|---|---|
| `bs-control` | Setup wizard with a one-time setup code, sign in, 2FA (and forced 2FA per group), the whole [admin API](/reference/admin-api), the node channel on port 8443, the [client API](/reference/client-api), scheduled backups, the free license (activation at setup, daily check-in, revocation), EPG refresh, ACME certificates and an optional HTTPS listener. |
| Client API | `player_api.php`, `get.php` (m3u and m3u_plus), `xmltv.php`, live, movie, series and radio URLs, connection limits (kick oldest or reject), kill from the panel, slots released when viewers leave. |
| `bs-node` | ffmpeg copy and LLOD inputs, ring buffer fan-out, HLS built in Go, fallback between sources and return to the main one, on-demand start and stop, server tree relays, created channels, VOD with Range, radio, per-node ffmpeg builds (4.4 to latest), process metrics, `/metrics`, standalone mode for testing. |
| `bs-license` | Free key per panel at setup, daily check-in, revoke and restore from its admin API. No limits. |
| Web panel | Every screen: dashboard, alerts, channels, created channels, movies, series, radio, categories, bouquets, EPG, M3U import, lines, live connections and history, resellers, packages, credits, groups, nodes, processes, bandwidth, security, API keys, audit log, settings, domains and HTTPS, AI assistant, backups, cache, license. A phone layout for resellers. English, Portuguese (Brazil) and Spanish. |
| Installer and packaging | `deploy/install.sh` and the setup wizard, `deploy/bs-provision.sh` (control, node, both, license), one system user per service, the local node enrolled by the wizard, `deploy/build.sh`, hardened systemd units, ffmpeg builds with checksums (4.4 built from source on request), Postgres, Redis and kernel tuning, firewall rules. |

## Known limits

- A cold on-demand HLS playlist takes about 4 seconds, because the node waits for a whole first segment. MPEG-TS starts in about 1 second.
- HTTPS on a node needs its own certificate (see [Cloudflare and HTTPS](/guides/cloudflare-https)). Self-signed certificates work in ffmpeg and VLC, but most apps and browsers need a real one.
- A node that joins from another machine does not learn its public address. Set **Public domain** in the node's settings, or viewers are sent to `127.0.0.1`. See [Add a node](/guides/add-node).
- Let's Encrypt `http-01` checks are answered on the control's plain port, 4580 by default. Use port 80 (`BS_HTTP_LISTEN=:80` or a port forward) or Cloudflare `dns-01`.
- The setting `epg.auto_map_new_streams` is stored but not used yet.
- The live connections page shows no bitrate for some clients, such as `curl`.

## Not tested end to end yet

- A node on a fresh second machine joined with the pasted install command. The join path was tested with role `both` only.
- A full backup restore on a new server.

## Coming next

| Area | State |
|---|---|
| XC_VM migration (`POST /imports/xcvm`) | The endpoint accepts and records the request, but does not copy data yet. |

Not in the first release at all: RTMP, MAG and Enigma2, transcoding, timeshift and catch-up, watch folders with TMDB.
