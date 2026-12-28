# Install a node or a proxy from the panel

The panel can install a new node or proxy for you over SSH. It runs the same installer as the manual command. You never open a terminal.

## Before you start

- A new machine with Ubuntu 22.04, Ubuntu 24.04 or Debian 12, with SSH on.
- A login for it: `root`, or a user that can use `sudo`. A password or a private key.
- The panel can reach the machine on its SSH port.
- The panel was installed from a release. It keeps the installer of its own version in `/opt/bitstream/release` and sends only that one. To use another folder, set `node_api.install_bundle` (`BS_NODE_API_INSTALL_BUNDLE`).

## 1. Enter the data

1. Open **Servers** and click **Add server** (or **Add proxy**, then pick the servers it covers).
2. Type a **name**, the **server address**, the SSH port and the user. Pick **Password** or **SSH key**.
3. With Cloudflare connected, the panel suggests the next free prefix (`s2`, `s3`) and lists your domains. Untick the ones this server should not have. Domains outside the panel go in **Other domains**.
4. Click **Continue**.

## 2. Check the server

1. The panel shows the key of the server. Compare it: on the server, run `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`. The login is sent only after you click **It is my server. Check it**.
2. The panel checks the system, the CPU type, the disk, ports 80 and 443, the connection to the panel and the DNS records. Nothing changes on the server or in DNS.
3. Fix what is in red and check again. Then type your panel password (and your 2FA code if it is on) and click **Install the server**.

## 3. Follow the steps

| Step | What happens |
|---|---|
| Install the programs | The installer runs on the server. **Show the log** opens its output. |
| Join the panel | The server connects. It stays in maintenance, so no viewer is sent to it yet. |
| Create the domains | One DNS only record per domain, for this server only. For a domain outside Cloudflare, the panel shows the record to create and goes on when it answers. |
| Issue the HTTPS certificates | One per domain that the panel manages. |
| Test access from outside | The panel opens each domain on the server. After that the server takes viewers. |

You can close the window. The servers page shows what is in progress, and **Follow** opens it again. When a step stops, **Try this step again** repeats only that step. A failed install asks for the login again, because the panel does not keep it.

For a panel proxy, open **Servers**, **Panel proxies** and click **Add proxy** ([more](/guides/panel-proxies)).

## What the panel does and does not do

- It uses the password or key once, in memory. It never saves them: not in the database, not in Redis, not in logs, not in the audit log.
- It refuses to run anything if the server key is not the one you confirmed.
- It sends the installer of this panel version and checks it on the server with SHA-256 before it runs. It never downloads a script from a link.
- It never changes a DNS record that points somewhere else. It says so and waits for you.
- Only one install runs on a server at a time. An install stops after 20 minutes.
- The audit log records who installed what, where, with which key fingerprint. No secrets.

## If it fails

- **The server key changed**: someone else may be on that address. Check the server before you try again.
- **The server refused the login**: check the user, the password or the key.
- **A domain already points somewhere else**: use another prefix, or delete the old record in Cloudflare and try the step again.
- **The server did not answer from outside**: open ports 80 and 443 in the firewall of your provider.
- **The panel does not have the installer of this version**: update the panel with the installer. It keeps a copy of the same version in `/opt/bitstream/release`.
- **Another CPU type**: the panel has the installer for one CPU type only (amd64 or arm64). Use the manual command from a release of the right type.
- Anything else: read the log. You can always run the manual command instead. See [Add a node](/guides/add-node) and [Add a proxy](/guides/proxies).
