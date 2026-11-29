# Read the logs

The **Logs** area shows what happened on your panel: who played what, which channels failed, what admins changed, and which lines look like restreamers or VOD downloaders. This guide shows how to find an answer fast.

## The views

| View | What you see | Who can open it |
|---|---|---|
| Activity | Finished client sessions: line, content, IP, time, data sent. | Admins, resellers (own lines) |
| Live connections | Who is watching right now. Updates live. | Admins, resellers (own lines) |
| IPs per line | Every IP a line used, and other lines on the same IP. | Admins, resellers (own lines) |
| Client logs | Every play, playlist and player API call, allowed or denied, with the reason. | Admins, resellers (own lines) |
| Stream errors | ffmpeg exits, source failovers, failed starts. Chart over time. | Admins |
| Stream ranks | Most watched channels and movies by hours and data. | Admins |
| On-demand scanner | On-demand starts, time to ready, failures, idle stops. | Admins |
| Open time | How long the server took to start live viewers: average and slow (p95), for all channels and the busiest ones. | Admins |
| Restream detection | Lines that look like a restream server, with a score. | Admins |
| VOD theft detection | Lines that look like a movie downloader, with a score. | Admins |
| Panel errors | Server errors of the admin API (status 500 and up). | Admins |
| System logs | Warnings and errors of the control and of every node. Updates live. | Admins |
| Login logs | Panel login attempts. | Admins |
| Admin actions | Every change made in the panel or by API keys. | Admins, resellers (own tree) |
| Encoding queue | VOD jobs on the nodes: waiting, running, failed, stuck. | Admins |
| Reseller logs | What each reseller did and what it cost. | Admins, resellers (own tree) |
| Credit logs | Every credit added or spent, with the balance after it. | Admins, resellers (own tree) |

A reseller never sees data of another reseller. Lines outside its tree answer "not found".

## Read the open time

Every live connection records its **open time**: from the moment the panel got the play request to the moment the server sent the first video byte. It has two parts:

- **Panel part** (`control_ms`): the panel checks the line and answers with the server address. A few milliseconds is normal.
- **Server part** (`node_first_byte_ms`): the server finds the start point and sends the first byte. For HLS it runs from the first playlist request to the first segment, so it also holds the player's own round trip.

The **Open time** view shows the average and the slow case (p95, 95 of 100 viewers were faster) for all channels and the 20 busiest ones. Live connections and Activity show it per viewer, like "0.1 s". Hover it to see the two parts.

The picture shows later than this. The player adds its own time: it opens, fills its buffer, waits for a full frame, then decodes. On a test PC, VLC took about 0.25 s to send its request and about 0.3 s to decode the first frame, so a server open time of 0.1 s gave a picture after about 0.9 s. Antivirus web scanning on the viewer's computer can hold plain HTTP video for seconds before the player gets it. The server cannot see that time, so a high open time here is a server problem, and a slow picture with a low open time is a client or network problem.

Connections from servers on an older version show a dash: they do not report the server part.

The **start buffer** settings (Settings, Streaming) decide where new TS viewers start. With 4 s for clients, a viewer gets the last 4 s or more at once, starting on a full frame, so the player fills its buffer in one go and shows the picture right away. The viewer then watches about 4 s behind live. Restreamer lines use their own, smaller value (1 s by default) to stay close to live.

## Filter

Every view has the same filter bar. Pick a time range (the last hour, 24 hours, 7 days, or your own dates up to 93 days). Then narrow it down by line, reseller, stream, node, IP or network (`203.0.113.0/24`), country or level. A level filter shows that level and worse: **warn** also shows errors.

The filters are part of the page address, so you can copy the link and send it to another admin.

## Export

**Export CSV** downloads what the filter shows, up to 10 000 rows. Open it in any spreadsheet. Cells that start with `=`, `+`, `-` or `@` get a leading quote, so a spreadsheet never runs them as a formula.

## Detections

Open a line in **Restream detection** or **VOD theft detection** to see why it got its score. Every piece of evidence shows its points, the value seen and your limit. Then pick one action:

- **Mark**: keep watching it. Nothing changes for the client.
- **Clear**: you checked it and it is fine. It flags again only if the score goes above its highest score so far.
- **Allow**: the line is a known restreamer, for example your own relay. It is never flagged again.
- **Disable**: turn the line off now.

To change the scores and the limits, see [Tune detection](./detection-thresholds).

## Ask the AI

If the AI assistant is on (see [AI explanations](./ai)), every view has **Analyze with AI**, and the Logs area has a question box.

- **Analyze with AI** sends a short summary of what the filter shows: counts, top 10 lists, a time series and detection evidence. It never sends the raw rows.
- **Ask a question** lets the model look up numbers with a few read-only tools: counts by stream, line, node or time, top errors, detection scores and session counts. It cannot run SQL, and it sees only what you can see.

Before anything leaves your server:

- IPs are cut to /24 (IPv4) or /48 (IPv6). Turn on **Include IPs** only when you need the exact address.
- Line names become codes like `line-1a2b3c4d`. The panel shows the real name next to them in the answer. The model never sees it.
- URLs, passwords and tokens in messages are removed.

The answer shows which data was used. You can copy it or save it to the incident notes. The answer can be wrong, so check the numbers in the view before you act on it.

Limits keep the cost under control: at most 10 requests in 10 minutes per user, a cap on the answer length, and a daily token budget for the whole panel. Set them in **Logs > Settings**. Every AI request writes an admin action with who asked, the view and the tokens used. The text itself is never stored there.

### Daily digest

Turn on **Daily digest** in **Logs > Settings** and pick the hour (UTC). Once a day the AI writes a short report about the last 24 hours: incidents, top errors, suspicious lines and trends. You find it in **Logs > Notes**, and you get a notification.

## How long logs are kept

Each family has its own retention in **Logs > Settings**. The defaults are 30 days for client, stream, on-demand and panel events, 14 days for system logs, 180 days for detections and 365 days for admin actions. Logs are stored per month, so old months go away in one step without slowing the panel down.
