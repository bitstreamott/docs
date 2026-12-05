---
layout: home

hero:
  name: Bitstream
  text: Run your own IPTV service
  tagline: Channels, movies, series, resellers and servers from one panel. Built in Go, fast to open, light on CPU.
  image:
    src: /logo-mark.svg
    alt: Bitstream logo
  actions:
    - theme: brand
      text: Install your first server
      link: /tutorials/install
    - theme: alt
      text: How it works
      link: /explanation/architecture
    - theme: alt
      text: Admin API
      link: /reference/admin-api

features:
  - title: Copy only, never transcode
    details: Nodes run ffmpeg with -c copy, or skip ffmpeg with LLOD. One input per channel, shared by every viewer from a fixed size memory buffer.
  - title: Fallback sources
    details: Each channel can have several sources. If one dies or freezes, the node moves to the next and returns to the main one once it is healthy again.
  - title: On-demand channels
    details: A channel starts when the first viewer arrives and stops when the last one leaves. HLS players wait for the first segment instead of failing.
  - title: Server tree
    details: Spread a channel over many nodes. The root pulls the source, the others relay from it, and each child knows how to fall back.
  - title: Works with the apps people use
    details: Xtream compatible player_api, get.php playlists, xmltv.php and the usual stream URLs. TiviMate, IPTV Smarters, XCIPTV, OTT Navigator, Kodi and VLC.
  - title: Safer by design
    details: Nodes never touch the database or see client passwords. Atomic connection limits, mTLS between control and nodes, short signed play tokens.
  - title: Resellers built in
    details: Credits, packages, sub-resellers and a phone friendly panel. Resellers only ever see their own clients.
  - title: Everything has an API
    details: The panel uses the same public admin API you can script. Scoped API keys, IP allowlists and optional request signing.
---

## What Bitstream is

Bitstream is a panel for running an IPTV service. You add channels and video on demand, group them into bouquets, and sell access through client lines, either yourself or through resellers. Viewers use the IPTV apps they already have.

It has three programs:

| Program | What it does |
|---|---|
| `bs-control` | The control plane. Runs the panel API and the client API, keeps track of connections and tells the nodes what to do. It never runs ffmpeg. |
| `bs-license` | The license server. Run by the platform, not by panel owners. It gives each panel a free key at setup. |
| `bs-node` | A streaming server. Opens each channel once and delivers it to viewers as MPEG-TS or HLS. You can run one on the same machine as the control or many on other machines. |

Data lives in PostgreSQL. Live state (connections, rate limits, node stats) lives in Redis.

## Where to start

- **New here?** Follow [Install your first server](/tutorials/install). It puts the control and a node on one machine.
- **Want to understand the design?** Read the [architecture overview](/explanation/architecture) and [how a viewer connects](/explanation/viewer-flow).
- **Writing an integration?** Go to the [admin API reference](/reference/admin-api) and the [client API reference](/reference/client-api).
- **Coming from another panel?** See [what we improved](/explanation/improvements).

## Project status

Bitstream works end to end: install, setup wizard, channels, VOD, radio, lines, resellers and playback, tested on a real server. A few things are still missing or untested. Pages that describe something not finished carry a <Badge type="warning" text="Coming next" /> badge, so you always know what works today. The full list is on the [status page](/status).
