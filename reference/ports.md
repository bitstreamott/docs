# Ports and firewall

| Service | Port | Who connects | What for |
|---|---|---|---|
| `bs-control` | 2082/tcp | browsers, IPTV apps, scripts | Plain HTTP: panel and admin API under the access code (`/<code>/`, `/<code>/api/v1`), client API (`/player_api.php`, `/get.php`, `/xmltv.php`, `/live/...`, `/movie/...`, `/series/...`). |
| `bs-control` | 2083/tcp | browsers, IPTV apps | HTTPS for the same, with the Let's Encrypt certificate of the panel domain. |
| `bs-control` | 8443/tcp | nodes | Node channel, mTLS. Enrollment is the only call without a client certificate. |
| `bs-node` | 80/tcp (8090 on installs before v0.1.2) | viewers, child nodes | HTTP delivery (`/s/<token>/...`) and relays (`/relay/<token>/...`). With **HTTPS only** on, viewers are redirected to HTTPS. |
| `bs-node` | 443/tcp (8091 on installs before v0.1.2) | viewers | HTTPS delivery, with the certificate the control sends. |
| `bs-license` | 8070/tcp | panels | License API. Platform only. |
| PostgreSQL | 12458/tcp (5432 on installs before v0.0.3) | `bs-control`, `bs-license` | Local only (`listen_addresses = 'localhost'`), unless an owner opens [external access](../guides/database-access) for one IP. |
| Redis | 6379/tcp | `bs-control` | Local only (`bind 127.0.0.1`), with a password. |

Nodes never connect to PostgreSQL or Redis. They only talk to the control on 8443 and to their sources.

## What the installer opens

The installer installs ufw and adds rules for the roles you install. With `--firewall on` (the default) it also turns ufw on. With `--firewall rules` it only adds the rules and leaves ufw as it was. With `--firewall off` it does not touch the firewall.

| Role | Ports |
|---|---|
| always | every port `sshd` listens on, and 22 |
| control | 2082, 2083, 8443 |
| node | the ports in `node.env`: 80 and 443 on new installs |
| license | 8070 |

SSH is allowed first, so enabling ufw never locks you out.

::: warning Extra ports
Anything not in this table is blocked once ufw is on. If you run a node on another port, for example a second node on 8092, allow it yourself:

```bash
sudo ufw allow 8092/tcp
```
:::

If viewers reach a node on another port than the one it listens on (NAT, port forward), set `BS_PUBLIC_PORT` (and `BS_PUBLIC_TLS_PORT`) in `node.env`. The node reports that port to the control, and viewers are redirected to it.

## Behind a reverse proxy or Cloudflare

- Add the proxy addresses to `http.trusted_proxies` (config) or the client API setting `trusted_proxies`. Otherwise every viewer looks like the proxy, and IP limits and blocks hit everyone at once.
- With Cloudflare, only the panel record may be proxied. Node records must be DNS only. Cloudflare's ranges are trusted by default (`http.cloudflare_proxies`), and `CF-Connecting-IP` is believed only from them.
- Node metrics (`/metrics`) answer only on loopback, so you do not need to firewall them.
