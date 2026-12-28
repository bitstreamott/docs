# Set up Cloudflare and HTTPS

Bitstream can create your DNS records in Cloudflare and get free Let's Encrypt certificates for the panel. Nodes serve HTTPS with certificate files you put on them.

Everything here lives in the panel under **Settings > Domains and Cloudflare**. The setup wizard already connected Cloudflare, created the panel DNS records and started the panel certificate, so most of it is done.

## The three tabs

| Tab | What it shows |
|---|---|
| Addresses | The address of the panel, the address you give to clients and the video addresses of each server. Each one says if it works and has a **Change** button. |
| Domains | Your Cloudflare accounts and what each domain is for. |
| Certificates | The HTTPS certificates. They renew by themselves. |

**Hide the IP** (the orange cloud) is on for every new address, video included. On some plans Cloudflare can slow down or block video. If that happens, open **Change** on that server and turn it off.

When you change the address of the panel or of the apps, the old one keeps working if it was in use. It appears in the list of reserve addresses, where you can stop using it.

## 1. Turn on HTTPS on the panel

The control serves HTTPS only when you give it a TLS port. Add this line to `/opt/bitstream/etc/control.env` and restart it:

```bash
BS_HTTP_TLS_LISTEN=:443
```

```bash
sudo systemctl restart bs-control
```

Until a real certificate is issued, the control answers with a self-signed one. ffmpeg and VLC accept it. Browsers and most IPTV apps do not, so get a real certificate (step 4) before you hand out `https://` links.

::: tip Port 80
The panel gets its certificate from Let's Encrypt by itself, with the `dns-01` challenge through the Cloudflare key of the setup wizard. No port 80 and no certbot are needed, and it renews on its own. Once the certificate is valid, the panel sets **SSL/TLS** to **Full (strict)** in Cloudflare by itself. It also turns on **Always Use HTTPS**, so the panel and the client API never answer over plain HTTP: Cloudflare redirects every `http://` request to `https://`.
:::

## 2. Connect Cloudflare (optional)

Use a Cloudflare account just for this panel, with no other domains, and its **Global API Key** ([dash.cloudflare.com/profile/api-keys](https://dash.cloudflare.com/profile/api-keys), **Global API Key**, **View**). The key controls the whole account, so a separate account keeps it away from anything else.

In the **Domains** tab, click **Connect Cloudflare**, type the account email and paste the key. Bitstream checks the key before saving it, stores it encrypted, and never shows it again. Afterwards the panel only shows its last characters. **Connect account** adds the domains of another account.

An API token still works: leave the email empty and paste a token with **Zone: Read** and **DNS: Edit**. With a token, set **SSL/TLS** to **Full (strict)** and turn on **Always Use HTTPS** yourself, unless it also has **Zone Settings: Edit**.

Then click **Use another domain** and choose what it is for:

| Option | What it does |
|---|---|
| Panel and apps | The panel and the apps address also work in this domain. |
| Video | Each chosen server gets its address in this domain. |

Saving creates the DNS records and the certificates. The first domain of the list is the main one for the video.

::: details Automate it
```bash
curl -s -X PUT $PANEL/cloudflare/token \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"api_token": "your-cloudflare-token"}'

curl -s $PANEL/cloudflare/zones -H "Authorization: Bearer $TOKEN" | jq

curl -s -X PATCH $PANEL/cloudflare \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"zone_id": "<zone id>", "panel_record": "tv.example.com", "panel_proxied": false, "auto_sync": true}'
```

`GET /cloudflare` tells you whether a token is set. `DELETE /cloudflare/token` removes it. The records stay, but they stop updating.
:::

## 3. Check the DNS

The **Addresses** tab checks the DNS of every address when you open it. **Check now** repeats it.

To see what the panel would change in the server records, open **Advanced** in the **Domains** tab and click **Preview DNS changes**. The panel lists what it would create, update or delete, and changes nothing yet. If it looks right, click **Apply**.

::: details Automate it
```bash
curl -s -X POST $PANEL/cloudflare/sync \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"dry_run": true}' | jq
```

Run it again with `"dry_run": false` to apply.
:::

## 4. Get a certificate for the panel

In the **Certificates** tab, click **Get certificate**. Type the **Domain** and pick how to prove you own it:

| Challenge | When to use it |
|---|---|
| `http-01` | The domain points to this machine and port 80 reaches the control (see the tip in step 1). |
| `dns-01` | Uses your Cloudflare token. Works behind firewalls. |

The order runs in the background. The list shows the status: **Waiting**, **Issuing**, **Valid**, **Expiring soon** or **Failed**, with the last error. Certificates renew on their own 30 days before they expire.

::: details Automate it
```bash
curl -s -X POST $PANEL/certificates \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"domain": "tv.example.com", "challenge": "dns-01"}'
```

The call answers `202` right away. Follow it with `GET /certificates`. Renew by hand with `POST /certificates/{id}/renew`.
:::

## 5. HTTPS on the nodes

When a viewer comes in over `https://`, the control redirects them to `https://<node>:<https port>`. So every node that HTTPS viewers can land on needs its own certificate and TLS listener. A node without one makes those viewers fail.

**Automatic (Cloudflare token set).** Give the node its domains on its Edit page. The Cloudflare sync creates the A and AAAA records. They go through Cloudflare when **Hide the IP** is on for that server. The control then gets a certificate for each domain with a DNS-01 check, so the node does not need port 80, and sends it to the node over its control channel. Renewed certificates are sent the same way. A `wildcard.` domain gets a `*.` record and a wildcard certificate. The server page shows the DNS and certificate state of each domain.

**Without Cloudflare.** The server page lists the exact records to create at your DNS provider. New installs turn on `BS_LISTEN_TLS=:443` with a self-signed certificate until a real one arrives. You can also bring your own certificate.

**Your own certificate.** On each node, put the certificate and key in a folder such as `/opt/bitstream/data/node/tls/`, readable by the `bs-node` user. Then add these lines to `/opt/bitstream/etc/node.env`:

```bash
BS_LISTEN_TLS=:443
BS_TLS_CERT=/opt/bitstream/data/node/tls/node.crt
BS_TLS_KEY=/opt/bitstream/data/node/tls/node.key
```

```bash
sudo systemctl restart bs-node
```

The node reports its HTTPS port to the control on its next heartbeat. If viewers reach it on another port (NAT), set `BS_PUBLIC_TLS_PORT` too.

For a quick test with only an IP, a self-signed certificate works for ffmpeg and VLC:

```bash
sudo mkdir -p /opt/bitstream/data/node/tls
sudo openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -days 825 \
  -subj "/CN=203.0.113.10" -addext "subjectAltName=IP:203.0.113.10" \
  -keyout /opt/bitstream/data/node/tls/node.key -out /opt/bitstream/data/node/tls/node.crt
sudo chown bs-node /opt/bitstream/data/node/tls/node.key /opt/bitstream/data/node/tls/node.crt
```

Replace `203.0.113.10` with the node's IP. For browsers and apps, use a real certificate for the node's domain.

## Extra panel domains from another Cloudflare account

The panel can open on more domains, kept in a Cloudflare account the panel does not manage. The panel never changes that account. It only checks your setup and routes the domain to the panel. Such a domain always goes through Cloudflare: the panel ports accept only Cloudflare once the panel is behind it.

In that Cloudflare account:

1. Create an A record for the domain with this server's IP, proxy on (orange cloud).
2. To open the panel without a port, add an Origin Rule for that host that changes port 443 to 2083. Without it the address is `https://domain:2083/`.
3. Set SSL/TLS to Full. Once the domain has a valid certificate, Full (strict) works too.

Then open `/settings/domains?tab=extra` in the panel, type the domain and click **Add and test**. The panel checks that the name resolves only to Cloudflare and that a request to it comes back to this panel. With port 443 working it also orders a certificate for the domain (http-01). **Test again** repeats the check after a change in Cloudflare.

The main panel domain, domains of the connected Cloudflare account and server domains cannot be added here.

## Real client IPs behind Cloudflare

When the panel record is proxied, every request arrives from a Cloudflare address. Bitstream reads the viewer's real IP from the `CF-Connecting-IP` header, but only when the request comes from one of Cloudflare's published ranges. Those ranges are on by default in `http.cloudflare_proxies`, so you do not have to add them anywhere. The header is ignored from any other address, so nobody can fake their IP with it.

For your own reverse proxy, see [behind a reverse proxy](/reference/ports#behind-a-reverse-proxy-or-cloudflare).
