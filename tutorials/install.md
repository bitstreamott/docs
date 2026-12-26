# Install your first server

In this tutorial you put Bitstream on one Linux server: the control plane, a streaming node, PostgreSQL and Redis, all on the same machine. At the end you have a running panel, an admin account and a connected node.

It takes about 15 minutes.

## What you need

- A server with **Ubuntu 22.04, Ubuntu 24.04 or Debian 12**, on amd64 or arm64. A fresh VPS is best.
- Root access over SSH.
- Internet access from the server. The installer downloads the release from GitHub.
- A domain on **Cloudflare** (the free plan is fine) and the Global API Key of that Cloudflare account. The wizard cannot finish without it. Step 0 shows how to get it.

::: tip Tested setup
The installer was tested end to end on Ubuntu 24.04. Ubuntu 22.04 and Debian 12 are supported by the script but were not run yet. Ubuntu 26.04 is accepted, with a warning, but not tested yet.

The installer first updates the system packages (`apt-get update` and `apt-get upgrade`). It never moves the server to a new Ubuntu or Debian release. If the update needs a reboot, it tells you, and you can reboot later.
:::

## 0. Prepare a Cloudflare account

Do this first, so the wizard does not wait for you.

For safety, create a **new Cloudflare account with no other domains** and add only the domain of this panel to it. The panel uses the Global API Key, which controls the whole account. With a separate account, the key reaches nothing else.

1. Create the account at [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) and add your domain to it. Point the domain's name servers to Cloudflare, as it asks.
2. Open [dash.cloudflare.com/profile/api-keys](https://dash.cloudflare.com/profile/api-keys).
3. Under **Global API Key**, click **View** and confirm your password.
4. Copy the key. The wizard asks for it with the account email.

The wizard stores the key encrypted. With it the panel creates the DNS records, gets the HTTPS certificate from Let's Encrypt and sets the SSL mode of the domain to **Full (strict)**, with **Always Use HTTPS** on.

## 1. Run the installer

The installer is small on purpose. It downloads the release from the [GitHub Releases](https://github.com/bitstreamott/bitstream/releases) of bitstreamott/bitstream, checks each file against the release `SHA256SUMS` and starts the panel in setup mode. Everything else is chosen in the wizard.

```bash
ssh root@your-server
curl -fsSL https://raw.githubusercontent.com/bitstreamott/bitstream/main/deploy/install.sh | sudo bash
```

It has only two options. `--version v1.2.0` installs a given release instead of the latest. `--dry-run` shows what it would download and do, and changes nothing:

```bash
curl -fsSL https://raw.githubusercontent.com/bitstreamott/bitstream/main/deploy/install.sh | bash -s -- --dry-run
```

At the end it prints the panel address and a one-time setup code:

```
==> Bitstream v1.2.0 is installed. Finish in the panel:
   Open:        http://203.0.113.10:2082/7f3a9c21d04b8e65/setup
   Setup code:  7KQM-2XPD
```

If you lose it, the code is also in a file:

```bash
cat /opt/bitstream/data/control/setup.code
```

Two services run now: `bs-control`, the panel in setup mode, and `bs-setupd`, a small helper that runs as root and does the install steps you pick in the wizard. The helper only takes orders from the panel on this machine, and it stops taking any once setup is done.

## 2. Open the setup wizard

You can open the wizard in two ways.

**Through an SSH tunnel (safest).** The panel has no HTTPS yet, so your password would cross the internet in clear text. A tunnel avoids that. On your own computer, run:

```bash
ssh -L 2082:127.0.0.1:2082 root@your-server
```

Keep that window open and go to `http://127.0.0.1:2082/<access code>/setup` in your browser. Through the tunnel the wizard sees you on the server itself, so it does not ask for the code.

**Straight to the server.** Open the address the installer printed and type the setup code on the first screen. The wizard checks the code before you go on. Do this only on a test server, or once HTTPS is set up.

## 3. Follow the wizard

Each install step shows what it is doing, line by line. If a step fails, the last lines tell you why, and **Try again** runs it again. Every step is safe to repeat.

1. **Language and time zone.** English, Spanish or Portuguese (Brazil), and your time zone. The rest of the wizard follows the language you pick.
2. **Welcome.** Type the setup code if the screen asks for it.
3. **Server test.** Click **Test this server**. It checks the CPU, memory, disk and network card, then measures the speed with Cloudflare for about 20 seconds. You see how many viewers and channels this server can take, at 3 Mb/s per viewer. That number becomes the server's viewer limit. At 80 % of it, or of the measured upload, the dashboard warns you. It never refuses viewers or channels. The result is an estimate. If the speed test cannot run, it counts with 1 Gb/s. Nothing is installed yet.
4. **Database.** Pick where your data lives. **Install it here** puts PostgreSQL and Redis on this server, tuned for its memory, with passwords that only the panel knows. **Use my own** connects a managed PostgreSQL or Redis instead (see [External Postgres and Redis](/guides/external-database)). Click **Install now**. It takes 2 to 5 minutes. The panel restarts at the end and the page carries on by itself.
5. **Admin account.** Pick a username and a password of at least 10 characters. A short sentence works well.
6. **Service name.** Clients see it in their apps and playlists.
7. **First server.** Pick **Use this server** and click **Install streaming here**. It installs ffmpeg and `bs-node` on this machine. Pick **Add a server later** if channels will run on other machines.
8. **Security.** **Turn on the firewall** closes every port Bitstream does not use. Your SSH port stays open first, so you do not lock yourself out. Pick **Not now** if your provider already filters traffic.
9. **Cloudflare.** Paste the token and click **Load my domains**. Pick your domain and the panel address, for example `painel` for `painel.example.com`. Keep **Use the Cloudflare proxy for the panel** on. **Streaming address** is required and starts as `s1`. Its proxy starts on: the Cloudflare proxy is not made for video on most plans, but it hides the server IP and protects your data. Check the public IP the wizard found, then click **Test connection**. **Finish setup** turns on only when the test passes.
10. **Done.** You are already signed in. The panel now opens at `https://painel.example.com`. The HTTPS certificate is issued in the background, which takes a few minutes. Click **Open the panel**.

To see what the helper did, on the server:

```bash
journalctl -u bs-setupd -n 50
```

## 4. Check the node

Open **Nodes** in the menu. Your server shows up there within a minute, with its CPU and memory. On the server you can also check the log:

```bash
journalctl -u bs-node -n 20
```

Look for the line `enrolled`.

::: details What happened behind the scenes
When you finished the wizard, `bs-control` wrote a single-use join token, valid for 60 minutes, to `/opt/bitstream/data/join/local.token`. `bs-node` was waiting for that file. It enrolled over `https://127.0.0.1:8443`, checked the control's certificate and deleted the file. A node that enrolls over loopback gets the `proxy` delivery mode, so viewers reach it through the panel address. With a streaming address it gets that address and the `redirect` mode, so viewers go straight to it. To add more machines, see [Add a node](/guides/add-node).
:::

## 5. Your free license

When you finished the wizard, the panel activated its free license. Bitstream has no limits: add as many lines, channels and servers as you like. The panel checks in once a day. If the license server is offline, nothing stops. Open **License** in the menu to see the key and the last check. See [Free, with a license](/explanation/licensing).

## What you have now

- `bs-control` running on port 2082, with the panel and the admin API at `/api/v1`.
- `bs-node` connected to it, ready to run channels.
- PostgreSQL and Redis on this machine, both listening only on localhost.
- Config in `/opt/bitstream/etc`, data in `/opt/bitstream/data`.

To see the panel address again, with its access code:

```bash
sudo bs-access code
```

::: tip Keep a backup away from the server
`/opt/bitstream/data/control/master.key` encrypts line passwords, API secrets and backups. Each backup carries it, locked with your license key, so a new server can open the file. Make a backup and keep it [away from this server](/guides/backups#send-backups-to-another-place).
:::

## Next

[Add your first channel](/tutorials/first-channel).
