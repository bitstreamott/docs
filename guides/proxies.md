# Add a proxy

A proxy hides your nodes and takes viewer traffic in front of them. Read [when to use proxy servers](/explanation/proxies) first.

## Before you start

- A new machine with Ubuntu 22.04, Ubuntu 24.04 or Debian 12. It can be small: a proxy runs no FFmpeg.
- It can reach the control on port **8443**, and the nodes it covers on port **8090**.
- Viewers can reach it on port **80** (and **443** with HTTPS). Proxies installed before v0.1.2 use 8090 and 8091.
- The release tarball, unpacked on the new machine.

## 1. Create the command

1. In the panel, open **Servers** and click **Add proxy**.
2. Pick the servers this proxy covers.
3. Type a note and pick how long the key is valid.
4. Click **Create proxy command**.

The panel shows a one line install command. It already has `--role proxy`. The installer skips FFmpeg and applies the **proxy** tuning preset: more connections and ports.

## 2. Run it on the new machine

Tip: the panel can also do this step for you over SSH. See [Install a node or a proxy from the panel](/guides/install-over-ssh).

Paste the command as root in the unpacked release. Keep the panel open. It shows **Waiting for the connection** and then **Connected** when the proxy joins. The proxy shows up in **Servers** with a **Proxy** badge.

## 3. Send viewers through it

Open the node the proxy covers. In the **Proxy** card, turn on **Viewers only through a proxy**. From now on:

- New viewers of that node are sent to one of its proxies, picked by load, country and ISP.
- A viewer that asks the node directly gets a plain **404 Not Found**. It looks like a page that does not exist.
- Live, movies, series, catch-up and DASH all go through the proxy.
- Restreamers go through the proxy too, unless you turn on **Restreamers skip the proxy** in **Settings > Streaming** (off by default).

To change which servers a proxy covers, open the proxy and edit its **Proxy** card.

## Check it

- **Connections** shows "via proxy" under the server name. Filter by proxy at the top.
- If all proxies of a node are offline, its viewers cannot play. Add a second proxy for safety.
