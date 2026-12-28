# Plugin store

Plugins add features to the panel. They come only from the Bitstream store, inside your panel. Installing a plugin from a file is no longer possible.

## Install a plugin

1. Open **Plugins** in the panel menu. You need to be an admin.
2. In the **Store** tab, open a plugin. You see its photos, price, what it can do and what changed in each version.
3. Click **Install**. The panel downloads the plugin, checks its signature and lists what it asks for. When a part of the plugin runs on servers, choose on which ones.
4. Enter your password, and the 2FA code if you use one, then confirm.

The plugin shows up in the **Installed** tab, where you turn it on or off, change its settings and uninstall it.

The store needs a license key. The free key works. If the page asks for one, enter it in **License**.

The store opens to each license step by step. While yours waits, the page shows **Available soon**. Licenses that already have a plugin have the store open.

## Paid plugins

Online payment is not open yet. Open the plugin, write a message if you want, and click **Ask for this plugin**. When the request is accepted, the **Install** button appears. If it does not, click **Check my plugins again**.

## Update

When a new version is out, the plugin shows **Update available**. Open it and click **Upgrade**. The update starts right away, without asking for your password. Settings and data stay.

## When a plugin stops

| Case | What happens |
|---|---|
| The end date is near | The Plugins page shows a notice from 7 days before. |
| The end date passed | It works for 7 more days, then stops. Settings and data stay. It starts again by itself after a renewal. |
| The store does not answer | Installed plugins keep working. Paid plugins stop after 30 days without an answer, and come back when the store answers. |
| The license is revoked | Paid plugins stop. Free plugins keep working. |
| It was installed from a file | It is off after the update. Install it from the store, its settings and data are kept. |

## What the store receives

Your server talks to `license.bitstreamott.com`. Your browser does not. The requests carry the license key, the panel id, the plugin and version you chose, and the message you write in a request.

## If a plugin breaks the panel

Turn on **Safe mode** in the **Installed** tab. It stops every plugin at once. If the panel does not open, set `BS_MODULES_SAFE_MODE=1` on the server and restart `bs-control`.
