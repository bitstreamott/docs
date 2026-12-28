# Add a node on another machine

A node is a server that delivers channels to viewers. Add more nodes when one machine runs out of bandwidth or CPU, or to have a server closer to your viewers.

The node on the panel's own machine joins by itself when you pick **Use this server** in the setup wizard. This page is for every other machine.

## Before you start

- The new machine runs Ubuntu 22.04, Ubuntu 24.04 or Debian 12.
- It can reach the control on port **8443** (TCP). The node always opens the connection, so it can sit behind NAT.
- Viewers can reach the node on port **80** (HTTP) and **443** (HTTPS). Nodes installed before v0.1.2 use 8090 and 8091. See [ports and firewall](/reference/ports).
- By default a node accepts both HTTP and HTTPS. To accept only HTTPS, turn on **HTTPS only** on the server's settings page. HTTP is then redirected to HTTPS and apps always get HTTPS links. Some old players and TV boxes do not handle HTTPS.
- You have the same release tarball you used for the control, unpacked on the new machine.

## 1. Create the install command

In the panel, open **Nodes** and click **Add server**.

1. Type a **name** and the domains of the server.
2. Click **Server without SSH? Make a command to run on it**.

The panel shows a ready to paste **command**. The key works only once and for 1 hour. The panel fills in the control address for you: the node API public URL if you set one (`node_api.public_url`), else the panel's host, with port 8443.

::: details Automate it
```bash
curl -s -X POST $PANEL/node-join-tokens \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"note": "edge in Frankfurt", "ttl_minutes": 60}' | jq -r .install_command
```

`ttl_minutes` goes from 5 to 1440 (24 hours). The default is 60. The answer also has the bare `token`, in the form `bsj1.<secret>.<hash>`. The last part is the hash of the control's certificate authority, so the node checks it talks to the right control before it sends anything. The token and the command are shown only in this answer.

List open keys with `GET /node-join-tokens` and revoke one with `DELETE /node-join-tokens/{id}`.
:::

## 2. Run it on the new machine

Tip: with the address and the login of the server, the panel does all of this for you, with DNS and certificates. See [Install a node or a proxy from the panel](/guides/install-over-ssh).

Open a terminal on the new machine as root, go to the unpacked release and paste the command. It looks like this:

```bash
sudo ./deploy/bs-provision.sh --node \
  --join 'bsj1.xxxxx.yyyyy' \
  --control https://panel.example.com:8443 \
  --domain edge1.example.com
```

`--domain` is optional. Fill it in the Add server dialog and the command already has it. Without it the installer asks on the terminal (press Enter to skip). You can add more domains later on the server's Edit page.

The installer sets up the ffmpeg builds (it compiles ffmpeg 4.4 from source, which takes a few minutes), tunes the kernel for the machine's RAM and link speed (see [Tuning](/guides/tuning#kernel-tuning-on-nodes)), adds the [firewall rules](/reference/ports#what-the-installer-opens), writes `/opt/bitstream/etc/node.env` with `BS_JOIN_TOKEN`, `BS_CONTROL_URL` and `BS_PUBLIC_HOST` (the domain), and starts `bs-node`.

On its first start the node:

1. Makes its own private key. The key never leaves the machine.
2. Sends a certificate request to `POST /node/v1/enroll` with the token.
3. Gets back its node id, its certificate and a secret for play tokens, and saves them in `/opt/bitstream/data/node`.
4. Opens the control channel (WebSocket over mTLS) and fetches its config.

Check it:

```bash
journalctl -u bs-node -f
```

You should see `enrolled` with the new `node_id`. In the panel the server shows up in **Nodes** as **Online** within a minute. After that the token is no longer needed.

## 3. Give the node a public address

Viewers are sent to the node with a redirect, so it needs a public name or IP. Open the server in **Nodes**, then **Edit**, and add its domains (the first one is the main one). Without it, viewers are sent to `127.0.0.1`.

You do not need to type the ports. The node reports its HTTP and HTTPS ports when it joins and on every heartbeat. If viewers reach it on other ports than the ones it listens on (NAT, a reverse proxy), set `BS_PUBLIC_PORT` and `BS_PUBLIC_TLS_PORT` in `node.env` and restart `bs-node`. A port typed in the panel is replaced by the next report.

::: details Automate it
```bash
curl -s -X PATCH $PANEL/nodes/2 \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"name": "edge-sp-1", "public_host": "sp1.example.com"}' | jq
```
:::

::: warning Cloudflare
If you use Cloudflare, new servers get the orange cloud by default, which hides their IP. Some Cloudflare plans limit video through the proxy, and it only forwards some ports. If channels get slow or stop, turn the option off on the server page. See [Cloudflare and HTTPS](/guides/cloudflare-https).
:::

## 4. Put channels on it

Open a channel in **Live streams**. In the **Servers** section, pick the new server. A new channel preselects the server when there is only one. For relays between servers, see the [server tree](/guides/server-tree).

## Useful node settings

| Panel label | API field | What it does |
|---|---|---|
| How clients are served | `delivery_mode` | `redirect` (default) sends viewers to the node with a 302. `proxy` makes the control stream through itself. A node that joins over loopback (the panel's own machine) gets `proxy` and the panel's host as its public domain. |
| Mode | `admin_status` | `maintenance` takes no new viewers but keeps the current ones. `disabled` stops everything. |
| Weight, Max clients | `weight`, `max_clients` | Load balancing weight (100 is normal) and a cap on viewers (0 means no cap). |
| FFmpeg build | `ffmpeg_version` | The build for the channels of this server. Empty picks the newest. A channel can use its own, see [FFmpeg versions](#ffmpeg-versions). |
| Internal URL | `internal_url` | What other nodes use to relay from this one, if it is not the public domain. |
| Allow private network sources | `allow_internal_sources` | Allow sources on private networks and UDP. Off by default. |

## FFmpeg versions

Several FFmpeg versions can be installed on one server. New installs come with 8.1 and the latest build.

1. Open **Servers**, then the server. In **FFmpeg versions**, click **Install** next to 7.1, 6.1, 5.1 or 4.4. The server downloads the version and checks it. Running channels keep playing, and nothing restarts.
2. Open the channel. In **Advanced**, pick the **FFmpeg version**. Only this channel uses it. A running channel changes over when it restarts, or without a cut with [Change FFmpeg process](./scheduled-restarts#change-the-process-now). **The server's version** is the default.

To change many channels at once, use **Tools**, **Mass edit**.

- Version 4.4 is compiled on the server and can take 10 minutes or more. It copies video and audio, and it does not read DASH sources.
- When a server of the channel does not have the chosen version, the channel runs there on the newest version of that server. The channel page shows a warning.
- DASH output is packaged by the newest version of the server, whatever the channel uses.
- To remove a version, click the bin next to it. A version that the server or one of its channels has chosen cannot be removed, and neither can the last one.
- Servers installed before this feature need the installer once, so the panel can install and remove versions on them.

## Python versions

Plugins can run programs on a server, and some need Python. The server page has a **Python versions** card with 3.11 to 3.14.

- The Python a plugin needs is installed with the plugin, on each server chosen for it. The card shows which plugins use each version.
- Click **Install** to add a version yourself, and the bin to remove it. A version that a plugin uses cannot be removed.
- The server downloads a fixed build, checks it and keeps it in its own folder. The Python of the system is not changed. When the system already has that version, it is used.

## Tests of a source

**Test** in the channel page runs on the server of the channel, with the FFmpeg version of the channel, and shows the name of that server. When that server is offline, the panel says so and does not test on another one.
