# How movies reach players

Each movie has a source mode. Pick it in the movie editor under **How players get this file**.

| Mode | What happens | Source address visible to clients | Counts a connection | Disk use |
|---|---|---|---|---|
| Protected stream | A server fetches the file and relays it | No | Yes | None |
| Direct source | The player gets the original link | Yes | No | None |
| Download to storage | A storage server copies the file once, then serves the copy | No | Yes | One copy |
| File already on the storage server | The storage server serves a file that is already on its disk | No | Yes | None |

## Protected stream (direct stream)

The default for links. The player asks the panel, the panel sends it to a server (or relays it itself when the server uses proxy mode), and that server fetches the file from your source and sends the bytes to the player.

- The source address, user and password never reach the player. They are not in any redirect, header or error message.
- Seeking works: the player's `Range` requests pass through, and the answer keeps `206 Partial Content`.
- It counts a connection slot and bandwidth like any movie.
- Nothing is stored and nothing is converted.

## Direct source

The player gets your original link and downloads from it. Fast and free for your servers, but clients see the address and any password in it. There is no connection limit and no statistics.

Links that carry credentials (`user:pass@`, a query string) or that use a provider account are never handed out: they play as a protected stream instead.

## Download to storage

Pick the storage server and save. The server downloads the file into its VOD folder (`vod_dir`, default `/opt/bitstream/media/vod`, which must be inside its `media_roots`). While it runs, the editor shows the progress. When it finishes, the movie plays from that copy. You can also select many movies in the list and click **Download to storage**.

## File already on the storage server (symlink)

For files you already put on the storage server's disk. Type the full path. Bitstream uses the file where it is, without copying, which is what XC_VM's "create symlink" was for.

If you delete or move the original, the movie stops working.

Safety checks:

- The path must be absolute, without `..`, and inside the server's media folders (`media_roots`). The panel refuses anything else when you save.
- The node opens the file inside its media folders only. A symlink that leads outside them is refused.

## Reprocess

For files on a storage server. **Reprocess** copies the same video and audio into an MP4 with the index at the start (`-c copy -movflags +faststart`). The file opens faster and players can seek. It does not re-encode, resize or change the quality. Subtitles that MP4 cannot hold are left out.

- The original stays until the new file is ready and checked. If anything fails, the movie keeps using the original.
- **Keep the original file** on (default): both files stay. Off: the old file is deleted after success, but only when Bitstream downloaded it. Files you placed yourself are never deleted.
- You can reprocess many movies at once from the list. Each storage server runs two jobs at a time.

## Duplicate

**Duplicate** (row actions or the editor header) makes a copy with a new id. It works for movies, series (with every season and episode), live channels, radios and created channels.

- Files are not copied on disk. The copy plays the same source URL, downloaded file or symlinked file. Reprocess with **Keep the original file** off can delete the file the other one still uses.
- Metadata, TMDB data, category and bouquets are copied. Channels also keep their sources in the same order, EPG mapping, DASH and archive settings and server tree.
- The copy starts disabled unless you tick **Turn on after duplicating**, so no server starts it by surprise.
- Not copied: sub channels, viewers, stats and archive recordings.
