# Panel access and emergency access

## Ports, access code and Cloudflare

New installs serve the panel, the admin API and the client API for IPTV apps on two ports:

| Port | What |
|---|---|
| 2082 | Plain HTTP. |
| 2083 | HTTPS, with the Let's Encrypt certificate of the panel domain. |

Cloudflare proxies both ports, so the same addresses work behind it, like `https://panel.example.com:2083/`.

The panel answers only under its access code, a random part of the address like `https://panel.example.com:2083/7f3a9c21d04b8e65/`. The installer prints it. Any other panel address gets a plain 404, so a visitor cannot tell which panel runs on the server. IPTV apps do not use the code.

```bash
sudo bs-access code       # show the panel address with its access code
sudo bs-access code new   # a new code; the old address stops working
```

`bs-access code` (or `bs-access link`) shows the address on the panel domain once the setup wizard has saved it, and the address by server IP. The IP address opens only for an IP let in with `bs-access allow`, while Cloudflare guards the ports.

### Only Cloudflare reaches the server

Once the setup wizard has put the panel domain behind the Cloudflare proxy, the firewall opens 2082 and 2083 only to Cloudflare's addresses. The server IP shows nothing to anyone else. The list of Cloudflare addresses is refreshed every day.

### Certificate and SSL mode

The panel gets the certificate from Let's Encrypt by itself (`dns-01` through the Cloudflare key) and renews it. No certbot and no port 80 are needed. Once the certificate is valid, the panel sets **SSL/TLS** to **Full (strict)** in Cloudflare: Cloudflare then checks this certificate, and the traffic is encrypted all the way to the server.

Installs made before v0.0.3 keep their ports and have no access code.

## Open the panel only by its domain

**Settings, Security, Open the panel only by its domain.** With this on, the panel and the admin API answer only when they are opened by the domain. A request to `http://203.0.113.10:2082/<access code>/` gets a plain "not found". Scanners that try every IP address on the internet find no login page.

- Turn it on from a browser that opened the panel by its domain. The panel refuses to turn it on from an IP address, so you cannot lock yourself out this way.
- The client API (`player_api.php`, `get.php`, `/live/...`) is not affected.
- Connections from the server itself (`127.0.0.1`, an SSH tunnel) always work.

## When the domain or Cloudflare is down

Sign in to the server over SSH as root and let your own IP in for a while:

```bash
bs-access myip                  # the IP you are connected from over SSH
bs-access allow 198.51.100.7 2h # let that IP open the panel for 2 hours
```

Time is written as `30m`, `2h`, `12h`, `2d` or `7d`. The default is `1h` and the maximum is `7d`. The command prints the address to open, with the access code.

An allowed IP gets past the "only by domain" rule, the panel IP list (**Who can open the panel**), the Cloudflare only firewall and the panel lockdown of [panel proxies](./panel-proxies). When the firewall is on, 2082 and 2083 are opened for that IP alone. Sign in still asks for the password and the 2FA code.

```bash
bs-access list                  # who is allowed and until when
bs-access remove 198.51.100.7   # end it now
```

The access ends by itself at the end time. The list is the file `/opt/bitstream/data/control/emergency-access`, one `IP unix-time` per line. It does not use the database, so it works when the panel cannot reach it.

If the panel lockdown itself must be undone, `bs-lockdown off` opens the public ports and holds them open until `bs-lockdown resume`.

Another way, with nothing opened: an SSH tunnel.

```bash
ssh -L 2082:127.0.0.1:2082 root@203.0.113.10
```

Then open `http://127.0.0.1:2082/<access code>/` on your computer.

## Admins only through Tailscale

[Tailscale](https://tailscale.com) creates a private network of your own, between your devices and the panel server. Devices outside that network cannot reach it.

With **Admins only through Tailscale** on, the admin panel is closed to outside access. It no longer opens from the public domain or from any other address on the internet. Only devices connected to your Tailscale network can sign in as admin. Resellers, API keys and the client API keep working on the public domain as before.

1. In the panel, open **Security, Tailscale** and click **Install Tailscale**. Only an owner can do it, with the password and a 2FA code. When it ends, click **Connect** and open the login link the panel shows. Approve with your Tailscale account. Install Tailscale on your computer too and sign in with the same account.

   Without the setup helper (older installs), install it by hand on the server, as root: `curl -fsSL https://tailscale.com/install.sh | sh`, then `tailscale up`.

2. In the panel, open **Security, Tailscale**. It shows the server's Tailscale address, for example `http://100.101.102.103:2082/`. Over Tailscale the panel opens without the access code at the end of the address.
3. Open the panel by that address. Then turn on **Admins only through Tailscale**. The panel refuses to turn it on from outside Tailscale, so you cannot lock yourself out by mistake.

With it on:

- Admins sign in and use the panel only through Tailscale, from the server itself, or from an IP let in with `bs-access allow`. On the domain, an admin gets "Admins can use the panel only through Tailscale".
- Resellers still sign in on the domain.
- API keys, the legacy XUI API and the client API (apps and playlists) are not affected.

The check uses the address that really connected to the server, never a forwarded header, so it cannot be faked through Cloudflare.

### Turn it off from the server

If you lose Tailscale access, connect to the panel server by SSH and run, as root:

```bash
bs-access tailscale off
```

Admins can sign in by the domain again right away (bs-control restarts). `bs-access tailscale` alone shows whether the rule is on.

## Restart services or the server

**Settings, Restart** in the panel. Only an owner can use it, with the password and a 2FA code each time. Every restart is written to the audit log.

- **Services:** `bs-control`, `bs-node`, `bs-edge`, `postgresql`, `redis-server` and `bs-setupd`, the ones installed on the panel server. No other service can be restarted from the panel.
- **The machine:** sends the restart signal to the operating system a few seconds after you confirm. Type `REBOOT` to confirm. Viewers on a node of this machine lose the stream until it is back. Other nodes keep running.

The work is done by `bs-setupd` as root, which accepts only that list.

### Streaming servers

The same page lists the streaming servers (nodes). For each one that is online:

- **Restart bs-node:** bs-node stops and systemd starts it again. Its channels stop for a moment and start again on their own.
- **Reboot:** the machine of that node restarts. Type `REBOOT` to confirm.

On the node, `bs-node` never gets root. It writes a request file, and a small root helper (`bs-node-power.service`) reboots only when the request is less than 2 minutes old. Nodes installed before v0.1.1 need the installer again to get this helper.

## Lost admin password

On the panel server, as root:

```bash
bs-access password              # the only admin of the panel
bs-access password maria        # when there is more than one admin
bs-access password maria 2fa-off  # the authenticator was lost too
```

It shows a temporary password. Sign in with it and the panel asks for a new one. Open sessions of that admin end. Clients, channels and viewers are not affected. The change is kept in the audit log.

If `bs-access` answers with its help text, the installation is older than this command. From v0.5.0 on, paste this as root. It resets the first admin:

```bash
DB=$(sed -n 's/^BS_DATABASE_URL=.*port=\([0-9]*\).*/\1/p' /opt/bitstream/etc/control.env | tail -1)
P=$(openssl rand -hex 8); H=$(printf '%s' "$P" | openssl passwd -6 -stdin)
q() { (cd /tmp && runuser -u postgres -- psql -p "${DB:-5432}" -d bitstream -qtA -v ON_ERROR_STOP=1 -c "$1"); }
U=$(q "SELECT id FROM users WHERE role='admin' AND enabled ORDER BY id LIMIT 1")
q "UPDATE users SET password_hash='$H', password_change_required=true WHERE id=$U; UPDATE refresh_tokens SET revoked_at=now() WHERE user_id=$U AND revoked_at IS NULL" &&
echo "User: $(q "SELECT username FROM users WHERE id=$U")   Temporary password: $P"
```

After many wrong passwords the panel refuses that username for 15 minutes, even with the right one. Wait and try again. Resellers ask an admin for a new password.
