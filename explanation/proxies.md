# When to use proxy servers

A proxy is a small server that stands in front of your nodes. Viewers connect to the proxy. The proxy gets the video from the node behind it. It runs no FFmpeg and pulls no sources.

## Why put a proxy in front of a node

- **Hide your nodes.** Viewers only ever see the proxy address. Turn on **Viewers only through a proxy** on the node, and the node ignores every viewer that does not come through one of its proxies. It answers them with a plain **404 Not Found**, the same answer as a page that does not exist, so scanners cannot tell a node is there.
- **Absorb blocks.** If an ISP or a country blocks an address, you lose a cheap proxy, not the node that holds your channels and your catch-up. Add a new proxy and viewers move to it.
- **Get closer to viewers.** A proxy in another region or another network can serve viewers there, with the same geo and ISP rules you use for nodes.

## What the proxy does

- **Live channels.** The proxy pulls each channel once from its node, then sends it to all of its viewers. One hundred viewers on a proxy use one connection on the node.
- **Movies, series and catch-up.** The proxy passes each request to the node as it comes, seeking included. The node still sends the file at full speed and keeps the speed limits.
- **DASH.** The proxy passes the manifest and the segments of the node as they are. The node makes the DASH output, so the proxy still needs no FFmpeg. Seeks, the line limit and kicks work like HLS.
- **Connections and kicks.** A viewer through a proxy counts on the node and on the proxy. The line limit is the same. Kicking a viewer cuts it at once. The real viewer address is kept, so logs and the IP lock still work.

## What it does not do

- Restreamers go through the proxy too. To let restreamer lines play straight from the node, turn on **Restreamers skip the proxy** in **Settings > Streaming**. It is off by default.

To add one, see [Add a proxy](/guides/proxies).
