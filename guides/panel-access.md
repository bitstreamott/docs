# Panel access and emergency access

The panel listens on port 4580 by default (`install.sh --panel-port N` picks another port on a new install). This page covers three things: opening the panel only by its domain, getting back in when the domain or Cloudflare is down, and why there is no secret access code in the URL.

## Open the panel only by its domain

**Settings, Security, Open the panel only by its domain.** With this on, the panel and the admin API answer only when they are opened by the domain. A request to `http://203.0.113.10:4580/` gets a plain "not found". Scanners that try every IP address on the internet find no login page.

- Turn it on from a browser that opened the panel by its domain. The panel refuses to turn it on from an IP address, so you cannot lock yourself out this way.
- The client API (`player_api.php`, `get.php`, `/live/...`) is not affected.
- Connections from the server itself (`127.0.0.1`, an SSH tunnel) always work.

## When the domain or Cloudflare is down

Sign in to the server over SSH as root and let your own IP in for a while:

```bash
bs-access myip                  # the IP you are connected from over SSH
bs-access allow 198.51.100.7 2h # let that IP open the panel for 2 hours
```

Time is written as `30m`, `2h`, `12h`, `2d` or `7d`. The default is `1h` and the maximum is `7d`. The command prints the address to open, like `http://203.0.113.10:4580/`.

An allowed IP gets past the "only by domain" rule, the panel IP list (**Who can open the panel**) and the panel lockdown of [panel proxies](./panel-proxies). When the firewall is on, the panel port is opened for that IP alone. Sign in still asks for the password and the 2FA code.

```bash
bs-access list                  # who is allowed and until when
bs-access remove 198.51.100.7   # end it now
```

The access ends by itself at the end time. The list is the file `/opt/bitstream/data/control/emergency-access`, one `IP unix-time` per line. It does not use the database, so it works when the panel cannot reach it.

If the panel lockdown itself must be undone, `bs-lockdown off` opens the public ports and holds them open until `bs-lockdown resume`.

Another way, with nothing opened: an SSH tunnel.

```bash
ssh -L 4580:127.0.0.1:4580 root@203.0.113.10
```

Then open `http://127.0.0.1:4580/` on your computer.

## Why there is no access code in the URL

Some panels put a random code in the address, like `http://server/abc123/`. It hides the login page from scanners, but the code ends up in browser history, proxy logs and shared screenshots, and it does not protect an account. Bitstream uses measures that hold even when the address is known:

- the panel only by its domain, behind Cloudflare, so the IP shows nothing;
- the panel IP list, for teams with fixed addresses;
- sign in limits per IP and per account, and automatic blocking of repeated failures;
- two-factor sign in, which can be required for every admin;
- `bs-access` for the day the domain is down.
