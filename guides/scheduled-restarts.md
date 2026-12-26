---
title: Scheduled restarts
---

# Scheduled restarts

A channel can restart on its own, every few hours or at fixed times. It can also change only its FFmpeg process, without cutting viewers.

## Set a schedule

1. Open the channel and go to **Advanced**, **Scheduled restart**.
2. Pick **Every X hours**, or **Days and times**. Times use the timezone of the panel.
3. Turn on **Change only the FFmpeg process** to keep viewers connected. When it is off, the whole channel restarts and viewers see a short cut.
4. Save. After a few seconds the page shows the next restart.

To set many channels at once, use **Tools**, **Mass edit**.

## How the process changes without a cut

1. The server opens a new FFmpeg process on the source that is on air. The old one keeps playing.
2. When the new process has picture, it goes on air and the old one closes. Viewers may see a few seconds again.
3. If the new process gets no picture in 20 seconds, it is closed and the channel stays as it was.

The source gets two connections for a few seconds. When the [source account](./fallback-sources#respect-your-provider-s-connection-limit) has no free connection, the channel is not touched.

Not available for 24/7 channels and for delivery mode direct. LLOD without FFmpeg has no process to change, so it can only restart as a whole.

## The queue

Channels due at the same time wait in line, and the oldest goes first. **Settings**, **Delivery defaults**, **Scheduled restarts at the same time** says how many go together. The default is 2, the maximum is 50. Restarts made by hand do not wait in this line.

A restart that fails is tried again every 10 minutes, for one hour. Then it waits for its next time. The channel page shows the reason. If the panel was off for more than an hour, the restarts it missed are skipped.

## Change the process now

In the channel list, open the menu of the channel and click **Change FFmpeg process**. The new process uses the saved settings, so it is also a way to apply a new FFmpeg version without a cut.

## With the API

```bash
# Every 12 hours, only the process
curl -s -X PATCH $PANEL/streams/101 \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"scheduled_restart": {"every_hours": 12, "ffmpeg_only": true}}'

# Monday and Thursday at 04:30 (0 is Sunday)
curl -s -X PATCH $PANEL/streams/101 \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"scheduled_restart": {"times": [{"days": [1, 4], "at": "04:30"}], "ffmpeg_only": true}}'

# Off
curl -s -X PATCH $PANEL/streams/101 \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"scheduled_restart": null}'

# Change the process now
curl -s -X POST $PANEL/streams/101/restart-ffmpeg -H "Authorization: Bearer $TOKEN"
```

`GET /streams/{id}` answers `scheduled_restart_state` with the next restart and how the last one went. Plugins use the same calls through the `api` callback, with the permission `streams:write`.
