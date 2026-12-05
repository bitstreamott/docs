# Architecture overview

Bitstream splits the work in two: a **control plane** that knows everything and streams nothing, and **nodes** that stream everything and know only what they need.

```mermaid
flowchart TB
  Panel[Web panel and scripts] -- admin API --> C
  App[IPTV apps] -- player_api, get.php, xmltv --> C
  C[bs-control] --> PG[(PostgreSQL)]
  C --> RD[(Redis)]
  C -. setup and daily check-in .-> L[bs-license]
  N1[bs-node, root] -- mTLS channel --> C
  N2[bs-node, child] -- mTLS channel --> C
  Src[Sources] --> N1
  N1 -- relay --> N2
  App -- 302 with play token --> N1
  App -- 302 with play token --> N2
```

## The parts

**bs-control** is the brain. It serves the admin API (used by the panel, scripts and agents) and the Xtream compatible client API (used by IPTV apps). It checks every viewer, counts connections, picks a node and signs a short play token. It tells nodes what to run over one WebSocket per node. It never runs ffmpeg and never carries video unless you ask it to (`proxy` delivery).

**bs-node** is the muscle. It opens each channel once, keeps it alive with fallback sources, and hands the same bytes to every viewer from a memory buffer. It builds HLS itself. It can relay a channel to other nodes. It never touches the database and never sees a client password: it trusts a play token signed by the control.

**PostgreSQL** is the source of truth: users, lines, catalog, nodes, settings, logs.

**Redis** holds live state that can be rebuilt: connection slots, rate limits, node stats, caches and change events. See [Redis keys](/reference/redis).

**bs-license** is run by the platform. At setup every panel gets a free license key, then checks in once a day. There are no limits, and an offline license server never blocks anything. See [Free, with a license](/explanation/licensing).

**The web panel** is a Vue single page app. It only knows the public admin API, so anything the panel does, you can script. It is written to be open sourced on its own.

## The contracts

The parts only talk through a few written contracts:

| Contract | Between | Where |
|---|---|---|
| Admin API | panel, scripts and `bs-control` | `spec/openapi/admin.yaml`, [reference](/reference/admin-api) |
| Client API | IPTV apps and `bs-control` | `spec/client-api.md`, [reference](/reference/client-api) |
| Node protocol and play token | `bs-control` and `bs-node` | `core/internal/shared/nodeproto`, `playtoken`, [reference](/reference/node-protocol) |

## Why this shape

- **Nodes are cheap and safe to add.** A node holds no database credentials and no client passwords. If one is compromised, the attacker gets a few streams, not your business. In older panels every load balancer had the main MySQL and Redis passwords.
- **One place decides.** Connection limits are counted atomically in Redis by the control, so two nodes can never both let the same line in past its limit.
- **Nodes keep working.** If the control or Redis goes down, viewers already watching keep watching. Only new connections fail, and they fail closed.

The control is a single point of failure in this first version. That is a known, documented trade-off.

## Read next

- [How a viewer connects](/explanation/viewer-flow)
- [Stream engine design](/explanation/stream-engine)
- [Security model](/explanation/security)
