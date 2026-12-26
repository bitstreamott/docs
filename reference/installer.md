# Installer

## install.sh

`deploy/install.sh` is the one command a person runs. It works on Ubuntu 22.04, Ubuntu 24.04 or Debian 12 (amd64 or arm64), as root. Ubuntu 26.04 is accepted with a warning: not tested yet.

```bash
curl -fsSL https://raw.githubusercontent.com/bitstreamott/bitstream/main/deploy/install.sh | sudo bash
```

| Option | What it does |
|---|---|
| `--version TAG` | Release to install, like `v1.2.0`. Default: the latest release. |
| `--dry-run` | Show what it would download and do, and change nothing. Needs no root. |
| `--pg-port N` | Port of the local PostgreSQL. Default 12458, so bots that try 5432 find nothing. New installs only. |
| `-h`, `--help` | Show the help. |

The control role also installs `bs-access`, to let one IP reach the panel when its domain is down. See [panel access](../guides/panel-access).

Every run first updates the system packages with `apt-get update` and `apt-get upgrade`, keeping existing config files. It never runs a release upgrade. If `/var/run/reboot-required` exists afterwards, it warns and goes on.

On a new server it downloads the release, checks each file against `SHA256SUMS`, keeps the whole release in `/opt/bitstream/dist`, and starts two services:

- `bs-control` in setup mode (`BS_SETUP_MODE=1` in `control.env`). It has no database yet and serves only the setup wizard on port 2082.
- `bs-setupd`, the setup helper. It runs as root and listens on `/run/bitstream/setupd.sock`, which only the `bs-control` user can use. It runs the install steps the wizard asks for (database and Redis, streaming on this server, firewall) with `bs-provision.sh` below, and streams the output to the wizard. After setup it refuses every request.

On a server that is already set up, it updates the system packages and Bitstream: same role, same firewall choice, no other Bitstream setting changes.

## bs-provision.sh

`deploy/bs-provision.sh` does the real work. The setup helper and the panel's **Add server** run it for you, so you rarely need it by hand. It is in `/opt/bitstream/dist/deploy` after install, and in the `bitstream-deploy.tar.gz` release asset. It is safe to run again: secrets are kept, configs are updated in place, and an existing PostgreSQL, Redis or ffmpeg install is reused. A new local database is PostgreSQL 18, from the PostgreSQL apt repository (PGDG) when the system has no package for it. Database and Redis passwords for an external server come from the environment (`PROVISION_DB_URL`, `PROVISION_DB_DIRECT_URL`, `PROVISION_REDIS_PASSWORD`) or from the options below.

### Examples

```bash
sudo ./deploy/bs-provision.sh --role control
sudo ./deploy/bs-provision.sh --node --join <token> --control https://panel.example.com:8443
sudo ./deploy/bs-provision.sh --role both --firewall rules   # add ufw rules, do not turn ufw on
sudo ./deploy/bs-provision.sh --role license           # platform license server (not for panel owners)
```

### Options

| Option | What it does |
|---|---|
| `--role control\|node\|proxy\|both\|license` | What to install. Asked on a terminal when you leave it out (control is the first choice). Without a terminal (or with `-y`) the default is `both`. `both` is for a test lab only and prints a warning. `license` installs the platform license server; panel owners never need it. |
| `--node` | Same as `--role node`. |
| `--role proxy` | A node without FFmpeg that serves viewers in front of other nodes, with the `proxy` tuning preset. The panel's **Add proxy** command passes it for you. See [Add a proxy](/guides/proxies). |
| `--join TOKEN` | Join token for the node. Implies `--role node` when no role is given. Needs `--control`. |
| `--control URL` | URL of the control's node API, port 8443. |
| `--domain NAME` | Node: its public domain, like `edge1.example.com`. The node joins with it as its first domain. Asked on a terminal when you join a node without it; press Enter to skip. |
| `--port-mbps N` | Node: the port speed of your hosting plan, in Mb/s. The capacity test counts with it when the speed test cannot run. The setup wizard sets it for the first server. |
| `--pg-port N` | Control: port of a PostgreSQL installed now. Default 12458, or what `install.sh --pg-port` chose. A PostgreSQL already on the server keeps its port. |
| `--db-url DSN` | Control: use an external PostgreSQL 14+ instead of installing one. Use `sslmode=verify-full`. See [External Postgres and Redis](/guides/external-database). |
| `--db-ca FILE` | CA bundle of the external Postgres. |
| `--db-direct-url DSN` | Optional. Direct Postgres URL for migrations and backups when `--db-url` is a pooler. A Neon `-pooler` host finds its direct host by itself. Without it, everything uses `--db-url`, as before. |
| `--pgbouncer` | `--db-url` is PgBouncer in transaction pooling. Needs `--db-direct-url`. |
| `--redis-addr HOST:PORT` | Control: use an external Redis instead of installing one. Local is recommended. |
| `--redis-user U`, `--redis-password P` | Redis ACL user and password. |
| `--redis-tls`, `--redis-ca FILE` | TLS to Redis, with an optional private CA. |
| `--spa-origins LIST` | Panel origins on another host, like `https://panel.example.com` on Cloudflare Pages. |
| `--ffmpeg LIST` | ffmpeg builds for nodes: `all`, `none`, or a list like `4.4,7.1,latest`. Default: the manifest default (`8.1,latest`). 4.4 is compiled from source, see below. |
| `--ffmpeg-force` | Download the ffmpeg builds again. |
| `--firewall on\|rules\|off` | ufw: add the rules and turn ufw on (default), only add the rules, or leave ufw alone. |
| `--no-firewall` | Same as `--firewall off`. |
| `--no-sysctl` | Do not write `/etc/sysctl.d/90-bitstream.conf`. |
| `--binaries DIR` | Use local `bs-control`, `bs-node` and `bs-license` from this folder instead of downloading them. |
| `--skip-binaries` | Do not copy binaries or the panel. Use what is already in `/opt/bitstream/bin`. |
| `--version TAG` | Release to install, like `v1.2.0`. Default: the latest release. |
| `--repo OWNER/NAME` | GitHub repository with the releases. Default: `bitstreamott/bitstream`. |
| `--dry-run` | Print the release asset URLs it would download for this role and stop. Needs no root. |
| `--release-url URL` | Download and use a release tarball (`bin/`, `web/`, `deploy/`) instead of the GitHub release assets. |
| `--memory-max SIZE` | systemd `MemoryMax` for `bs-control` and `bs-node`, for example `2G`. |
| `--public-host HOST` | Public name or IP of this host. Default: the detected primary IP. |
| `--force-os` | Try anyway on a distribution that was not tested. |
| `-y`, `--yes` | Never ask. |
| `-h`, `--help` | Show the help. |

## What goes where

| Path | Contents |
|---|---|
| `/opt/bitstream/bin` | The binaries. On the panel server also `rclone`, a pinned version checked against its sha256, which sends backups to [other places](/guides/backups#send-backups-to-another-place). |
| `/opt/bitstream/etc` | `control.env` (`root:root`, 0600: it holds database and Redis passwords; systemd reads it as root), `node.env` (`root:bs-node`) and `license.env` (`root:bs-license`), mode 0640. `.install-secrets` (0600, root) keeps the database and Redis passwords for the next run. |
| `/opt/bitstream/data/{control,node,license}` | Data of each service, mode 0700, owned by that service's user. |
| `/opt/bitstream/data/join` | Role `both` only. Mode 2770, `bs-control:bs-node`. Holds `local.token`, the one-time join token the setup wizard writes for the local node. |
| `/opt/bitstream/media/vod` | Node: the VOD folder (`vod_dir`). Download and reprocess jobs write here. Mode 0750, `bs-node:bs-node`. A proxy does not get it. |
| `/opt/bitstream/data/node/archive` | Node: the TV archive folder (`BS_ARCHIVE_DIR`), also read for timeshift. Mode 0750, `bs-node:bs-node`. A proxy does not get it. |
| `/opt/bitstream/logs` | Mode 1770, `root:bitstream`. |
| `/opt/bitstream/ffmpeg/<version>/bin` | ffmpeg and ffprobe builds. |
| `/opt/bitstream/web` | The built panel. |
| `/opt/bitstream/data/control/geoip` | `country.mmdb` and `asn.mmdb`, the free DB-IP Lite databases (CC BY 4.0). Downloaded at install when the server is online; the panel updates them weekly. See [IP location](/guides/geoip). |
| `/etc/systemd/system/bs-*.service` | systemd units. |
| `/etc/sysctl.d/90-bitstream.conf` | Kernel tuning. Delete it to go back to the defaults. |
| `/opt/bitstream/data/tune/` | Node: tuning requests from bs-node (`request.json`) and the root helper's answer (`result.json`), and the same for FFmpeg installs (`ffmpeg-request.json`, `ffmpeg-status.json`). Owned by root, sticky. |
| `/etc/systemd/system/bs-node-tune.{path,service}` | Node: the root helper that applies tuning from the panel. |
| `/etc/systemd/system/bs-node-ffmpeg.{path,service}` | Node: the root helper that installs another FFmpeg version when the panel asks. It accepts only versions of the manifest in `/opt/bitstream/lib/ffmpeg`. |
| `/etc/postgresql/<ver>/<cluster>/conf.d/90-bitstream.conf` | PostgreSQL tuning. |
| `/etc/redis/bitstream.conf` | Redis settings, included from `redis.conf`. |

## Firewall

With `--firewall on` or `rules`, the installer installs ufw and adds these rules:

| Role | Ports (tcp) |
|---|---|
| all | every port sshd listens on, plus 22 |
| control | 2082, 2083, 8443. Once the panel domain goes through the Cloudflare proxy, 2082 and 2083 accept only Cloudflare. |
| node | the ports in `node.env`: 80 and 443 on new installs |
| license | 8070 |

With `on` it then turns ufw on if it was off.

::: warning
If ufw was off before, the default `--firewall on` turns it on, and every port not in the list is blocked from then on (for example a second node on port 8092). Use `--firewall rules` when you manage the firewall yourself, or `--firewall off` to leave it untouched.
:::

## System users

Each service runs as its own system user: `bs-control`, `bs-node` and `bs-license`. They share the group `bitstream`, which only lets them enter `etc/` and `data/` and write `logs/`. Each data dir and env file belongs to its service, so the node (and any ffmpeg it runs) cannot read the control's master key or the license admin key. The systemd units also set `InaccessiblePaths` for the other services' files. Running the installer on an older install moves the files to the new owners.

## Where the node can write

`bs-node.service` uses `ProtectSystem=strict`, so the node can write only to the folders in its `ReadWritePaths` line. Each run of the installer creates the VOD and archive folders and puts them in that line, in the unit itself. If you set `BS_VOD_DIR` or `BS_ARCHIVE_DIR` in `node.env`, run the installer again: it creates that folder and adds it too. Media roots (`media_roots`) are only read, so they need no entry. An archive folder you set for one node in the panel needs a drop-in with its own `ReadWritePaths`.

## ffmpeg 4.4

The public static 4.4 builds crash on MPEG-TS input, so the manifest marks 4.4 with layout `source`. The installer then runs `deploy/ffmpeg/build-ffmpeg.sh` and compiles a lean copy-only ffmpeg 4.4.5 into `/opt/bitstream/ffmpeg/4.4`. It installs `build-essential`, `nasm`, `pkg-config` and `libssl-dev` if they are missing, and takes a few minutes. You can run it by hand too:

```bash
sudo bash deploy/ffmpeg/build-ffmpeg.sh 4.4.5 /opt/bitstream/ffmpeg/4.4
```

## Notes

- The node unit is not enabled until it has a join token, a join token file (role `both`) or an identity from an earlier join, so it does not crash-loop on boot. On role `both`, `bs-node` starts and waits for the setup wizard to write `local.token`.
- At the end the installer prints the panel URL and the one-time setup code from `data/control/setup.code`. Through an SSH tunnel (loopback), setup needs no code. It also reminds you to have the Global API Key of a Cloudflare account ready: the wizard cannot finish without one.
- Other ffmpeg downloads are checked against a pinned sha256, or the release checksum list for `latest` builds. The 4.4 source has a pinned sha256 too.
- The rclone download is not fatal. Without it the panel works, and the Backups page says that nothing is sent. Run the installer again to get it.
- The GeoIP download is not fatal. Without internet the install goes on and the panel fetches the files later.
- When the role changes between runs on the same host, the PostgreSQL size changes too, and PostgreSQL restarts.

## Setup wizard and Cloudflare

The setup wizard needs a working Cloudflare connection to finish. It checks the token, writes the DNS records for the panel and starts the HTTPS certificate. See [Install your first server](/tutorials/install) for the token permissions.

Two variables on the control process exist **for test labs only**. Put them in `/opt/bitstream/etc/control.env` and restart `bs-control`. Nothing in the panel or the API can set them.

| Variable | Effect |
| --- | --- |
| `BS_SETUP_SKIP_CLOUDFLARE=1` | The wizard can finish without Cloudflare. The panel keeps the address you opened it on, with no DNS records and no certificate. For automated tests and offline dev. Never on a real server. |
| `BS_CLOUDFLARE_API_URL` | Sends every Cloudflare API call to this URL instead of `https://api.cloudflare.com/client/v4`. For a fake Cloudflare server in tests. |

## Release assets

Each release on bitstreamott/bitstream has these files. The names have no version, so `releases/latest/download/<name>` always works.

| File | What |
|---|---|
| `bs-control-linux-amd64`, `bs-control-linux-arm64` | Control plane. |
| `bs-node-linux-amd64`, `bs-node-linux-arm64` | Node. |
| `bs-license-linux-amd64`, `bs-license-linux-arm64` | Platform license server. |
| `bitstream-web.tar.gz` | The web panel. |
| `bitstream-deploy.tar.gz` | The installer, the systemd units and the ffmpeg manifest. |
| `SHA256SUMS` | Checksums of every file. Check by hand with `sha256sum -c --ignore-missing SHA256SUMS`. |

Releases are built by the Bitstream team. They are the only place binaries come from.
