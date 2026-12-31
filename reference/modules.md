# Modules reference

Everything a module can declare and do. Plugins are modules that come from the [plugin store](/guides/plugin-store). The store does not take plugins from other authors for now. The machine readable contract is in `spec/modules/` (JSON Schemas and `README.md`).

## Package

A module is one zip file:

| Path | Needed | What |
|---|---|---|
| `module.json` | yes | The manifest, first in the zip. |
| `signature` | yes | Base64 ed25519 signature of the exact `module.json` bytes. |
| `backend/<os>-<arch>/<file>` | no | The backend executable, one per platform. |
| `ui/index.js` | no | The frontend, one ES module. |

Every file other than `module.json` and `signature` must be listed in `files` with its sha256. A missing, extra or changed file stops the install.

## Manifest fields

| Field | Type | Rule |
|---|---|---|
| `id` | string | `^[a-z][a-z0-9_]{1,31}$`. Unique. Used in URLs and storage. |
| `name` | string | 1 to 60 characters. |
| `version` | string | `x.y.z`. Installing a higher version upgrades. A lower one is refused. |
| `bitstream` | string | Supported Bitstream versions: `>=1.0.0 <2.0.0`, `^1.0.0`, `~1.2.0` or `*`. |
| `author`, `description`, `license` | string | Shown on the review screen. Description up to 500 characters. |
| `permissions` | string[] | Admin API scopes the module may use, plus `client_routes`, `catalog:sync`, `servers:choose` (choose the servers it runs on), `servers:channels` (control the channels of its servers) and `servers:panel` (use the storage and the screen from its servers). |
| `backend.exec` | object | `"linux/amd64": "backend/linux-amd64/hello"`. Keys are Go `GOOS/GOARCH`. |
| `servers` | object | `{exec, filters, calls}`: a part that runs on the servers the admin chooses. See [Part that runs on servers](#part-that-runs-on-servers). Needs Bitstream 0.7.0. |
| `requires.python` | string | Python version the plugin needs: `3.11`, `3.12`, `3.13` or `3.14`. See [Python](#python). Needs Bitstream 0.7.0. |
| `requires.python_packages` | object | Python libraries to install: `"requests": "2.32.3"`. See [Python libraries](#python-libraries). |
| `uninstall.python_packages` | string[] | The same libraries, to remove on uninstall. Required when there are libraries. |
| `ui.entry` | string | Path of the ES module in the zip. |
| `hooks.filters` | object[] | `{name, fail_closed, timeout_ms}`. See [Filters](#filters). |
| `hooks.events` | string[] | Event types to receive. See [Events](#events). |
| `jobs` | object[] | `{name, cron}` with a 5 field cron. See [Jobs](#jobs). |
| `settings` | object | JSON Schema of the settings form. See [Settings](#settings). |
| `i18n` | object | Frontend strings per locale: `en` (required), `pt-BR`, `es`. |
| `data_version` | integer | Version of the module's stored data. Default 0. |
| `files` | object | `path: sha256 hex` of every other file. |

## Permissions

| Permission | Lets the module |
|---|---|
| Any admin API scope (`lines:read`, `streams:write`, ...) | Call those admin API endpoints through the `api` callback. The full list is `x-scopes` in `spec/openapi/admin.yaml`. |
| `client_routes` | Answer public URLs under `/m/<id>/` on the client port. |

The `api` callback runs as the module's own API key, named `Module: <id>`. It is limited to the granted scopes, to 600 requests per minute, and every change is in the audit log. It can never do what needs a signed in person: 2FA, passwords, API keys or modules.

Filters need no permission of their own, and most events need the read permission of their area. The review screen lists every hook so the admin sees what the module can change.

## Backend process

- Started by bs-control when the module is enabled. Working folder: `<modules dir>/<id>/<version>`. Clean environment: `PATH`, `HOME`, `BS_MODULE_ID`, `BS_DATA_DIR`, and `BS_PYTHON` when the manifest asks for Python. No database or Redis password.
- JSON-RPC 2.0 on stdin and stdout, one JSON object per line, up to 16 MiB. stderr goes to the module log.
- Settings changes restart the process. Stopping closes stdin, then kills the process after 5 s.
- Methods and payloads: `spec/modules/README.md`.

| From control | Deadline |
|---|---|
| `init` | 10 s |
| `filter` | `timeout_ms`, default 200 ms, at most 2000. `stream.url`: default 10 000 ms, at most 60 000 |
| `event` | 5 s |
| `http` | 10 s |
| `job` | 60 s |

| From module | Does |
|---|---|
| `api` | Admin API call as the module's key. Path relative to `/api/v1`. |
| `kv.get`, `kv.set`, `kv.delete`, `kv.list` | The module's own storage. See [Storage](#storage-kv). |
| `screen.send` | A message to the open screens of the module. See [Use the panel from the server](#use-the-panel-from-the-server). |
| `secret.get`, `secret.set`, `secret.delete` | Text up to 256 KiB, encrypted in the panel database. Use it for passwords. |
| `cron.set`, `cron.list`, `cron.delete` | Schedules made while the module runs. See [Schedules made by the plugin](#schedules-made-by-the-plugin). |
| `notice.set`, `notice.clear` | A notice in the bell and on the Alerts page. See [Notices](#notices). |
| `lock`, `unlock` | A named lock shared by every process of the module. |
| `panel` | The panel timezone, its version and whether a list import is running. |
| `catalog.*` | Keep channels, movies and series in the panel. Needs the permission `catalog:sync`. See the [module contract](https://github.com/bitstreamott/spec/blob/main/modules/README.md). |
| `log` (notification) | A line in the module log, or in the log of a channel. See [Write in the log of a channel](#write-in-the-log-of-a-channel). |

### Files

`BS_DATA_DIR` is `<modules dir>/<id>/data`. The module can write files there and run programs from there. An update keeps the folder. Uninstalling deletes it, unless you keep the data. It is not in the panel backup, and each panel machine has its own.

### Python

With `"requires": {"python": "3.12"}` the panel prepares Python before it installs the plugin:

1. It uses `/usr/bin/python3.12` or `/usr/local/bin/python3.12` when the server has it with its whole standard library, `venv` included. The installer puts the `python3` of the system there, with pip and venv.
2. If not, it downloads a build of [python-build-standalone](https://github.com/astral-sh/python-build-standalone) from GitHub (about 30 MB), checks its sha256 and keeps it in `<modules dir>/.python`. The Python of the server is not changed, and other plugins share the download.

The review screen says which one will be used. If the download fails, nothing is installed, and an update leaves the old version running.

A backend file that ends in `.py` is started with that Python. Any backend finds it in `BS_PYTHON`.

### Python libraries

The panel installs libraries from PyPI for a plugin. The manifest declares each one twice: to install it, and to remove it.

```json
"requires": {
  "python": "3.12",
  "python_packages": { "requests": "2.32.3", "certifi": "2024.8.30", "charset-normalizer": "3.4.0", "idna": "3.10", "urllib3": "2.2.3" }
},
"uninstall": { "python_packages": ["requests", "certifi", "charset-normalizer", "idna", "urllib3"] }
```

- Names are in lowercase with `-`, versions are exact, at most 60. When the two lists differ, the plugin is refused.
- Only what is declared is downloaded. List the libraries that your libraries need too. If one is missing, the install stops and the error names it.
- Only ready made packages (wheels) are used. Nothing is compiled on the server.
- `pip install` inside the plugin downloads nothing.
- Each plugin has its own libraries. The server and the other plugins do not see them.

| When | What the admin sees |
|---|---|
| Before the install | The review screen lists the libraries. |
| It worked | A message with the installed libraries. The health screen lists them too. |
| It failed | The reason given by pip. Nothing is installed, and an update leaves the old version running. |
| Uninstall | The libraries that will be removed, then a message when they are gone. They are removed also when the data is kept. |
| They could not be removed | The plugin stays on the list, stopped, with the error. Uninstall it again. |

If the folder is lost, the panel installs them again when the plugin starts.

## Filters

Filters run while a viewer waits. Modules run in id order; each one gets the previous one's output.

| Hook | Runs on | Data | Return |
|---|---|---|---|
| `playlist` | `get.php` | `line`, `type`, `entries[]` (`kind`, `id`, `name`, `tvg_id`, `logo`, `group`, `url`) | `{"data": {...}}` with the entries to write |
| `player_api` | `player_api.php` | `line`, `action` (`login` or the `get_*` action), `body` | `{"data": {...}}` with the new `body` |
| `play.authorize` | stream URLs, before a connection slot is taken | `line`, `kind`, `content_id`, `ip`, `user_agent`, `country`, `asn` | `{"allow": bool, "reason": "..."}` |
| `stream.source` | channel sources, before the config goes to a node | `stream_id`, `name`, `kind`, `url`, `user_agent`, `headers`, `variant`, `audio_variant` | `{"data": {...}}` with the source fields to change, including `input_args` (extra FFmpeg input options). A field left out stays as it was |
| `stream.url` | a source that failed, when this plugin is chosen in it | `stream_id`, `source_id`, `name`, `kind`, `position`, `node_id`, `url`, `error`, `reason`, `attempt` | `{"data": {"url": "https://..."}}`, or `{"data": {"url": null}}` when there is none. See [A new URL for a source](#a-new-url-for-a-source) |

- Playlist URLs hold `{username}` and `{password}` placeholders. Modules never see line passwords. Entries you add can use them too.
- `play.authorize`: the first deny wins. The viewer gets 403 with your reason. Keep it short.
- When a module fails or is too slow it is skipped (fail-open). With `"fail_closed": true` the request fails instead, and `play.authorize` denies. Use it only when letting the request through would be worse than an outage.
- Filtered responses are not served from the pre-gzipped cache, so every filter has a cost on busy panels.

### Part that runs on servers

A channel runs on a server. When the work must be done there, with the address and the programs of that server, the manifest names a program for the servers:

```json
"servers": {
  "exec": { "linux/amd64": "server/main.py", "linux/arm64": "server/main.py" },
  "filters": ["stream.url"],
  "calls": ["check"]
}
```

- It needs `filters`, `calls` or one of the permissions `servers:channels` and `servers:panel`. Only `stream.url` can run on servers for now. It must also be in `hooks.filters`.
- With more than one server, the admin chooses the servers in the install screen, also in the update that brings this part. To change them later, open the plugin menu and click **Servers**. The card of the plugin shows the state on each one.
- Each server gets the package from the panel, checks its signature, and installs the Python and the libraries of `requires`.
- A server outside the list does not run the plugin, and the panel does not run it in its place. The channel goes to its next source, and the channel page shows a warning.
- The program gets `init`, with `settings` and `node_id`, `filter` and `call`. It can send `log` and, with a permission, `channel.*`, `kv.*` and `screen.send`. Calls such as `api` and `secret.*` work only in the backend, on the panel.
- The settings of the plugin go to the chosen servers, passwords included.
- `BS_DATA_DIR` is a folder on that server. It is deleted when the server leaves the list.
- The program reads only its own package, its Python, the system folders and `/opt/bitstream/ffmpeg` (for example `/opt/bitstream/ffmpeg/8.1/bin/ffprobe`). It writes only in `BS_DATA_DIR` and in the temporary folder. What it starts has the same limits.
- The server needs bs-node 0.7.0.

### Run a script on a server

`calls` lists what can be run on demand. No port is opened on the server: the request goes through the connection it already has with the panel.

From the backend of the plugin:

```json
{"jsonrpc":"2.0","id":5,"method":"server.call","params":{"node_id":3,"call":"check","data":{"args":["news","1080"]}}}
```

From another system, with an API key that has the scope `modules:call`:

```bash
curl -X POST https://panel.example.com:2083/api/v1/modules/python_scripts/call \
  -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"node_id": 3, "call": "hello", "data": {"args": ["news", "1080"]}}'
```

```json
{"results":[{"node_id":3,"name":"LB 3","ok":true,"data":{"code":0,"stdout":"...","stderr":""},"error":"","ms":812}]}
```

- Without `node_id` it runs on every server of the plugin, with one result for each.
- `timeout_ms` is up to 300000 from the backend and up to 25000 from the admin API.
- `data` has up to 1 MiB and each answer up to 4 MiB. A plugin runs up to 32 calls at the same time on a server.
- Calls need Linux 5.13 or newer on the server, which isolates the program. Ubuntu 22.04 and Debian 12 have it.
- Calls from the admin API go to the audit log, without `data`.

The example `python_scripts` (core repository, `examples/modules`) runs scripts that read their parameters in order (`sys.argv`) and print the answer. Put the script in `server/scripts/`, name it in `CALLS` of `server/main.py` and in `servers.calls` of `module.json`.

### Control the channels of the server

From Bitstream 0.9.0, on the panel and on the server. With the permission `servers:channels`, shown at install, the program on the server controls the channels of that server. It talks to bs-node on the same machine and the panel is not asked, so it works the same when the panel is away. A plugin with this permission needs neither `filters` nor `calls`.

| Call | Params | Result |
|---|---|---|
| `channel.list` | `{}` | `{"channels": [...]}` |
| `channel.get` | `{"stream_id": 7}` | the channel, plus `sources` (what plays now), `panel_sources`, `input_args`, `stats` and `log` (last lines of FFmpeg) |
| `channel.set_sources` | `{"stream_id": 7, "sources": [...], "now": true}` | `{"changed": bool}` |
| `channel.clear_sources` | `{"stream_id": 7, "now": true}` | `{"changed": bool}` |
| `channel.start`, `channel.stop`, `channel.restart` | `{"stream_id": 7}` | `{}` |

A channel has `stream_id`, `name`, `state` (`starting`, `running`, `stalled`, `backoff`, `stopped`), `source_index`, `error`, `reason`, `restarts`, `on_demand`, `viewers`, `relayed` (the picture comes from the parent server) and `plugin` (the plugin that gives its sources, or empty).

```json
{"jsonrpc":"2.0","id":1,"method":"channel.set_sources","params":{"stream_id":7,"sources":[
  {"url":"https://example.com/live.m3u8","user_agent":"Player/1.0","headers":{"Referer":"https://example.com/"},"input_args":["-probesize","500000"]},
  {"url":"http://127.0.0.1:9000/7.ts"}]}}
{"jsonrpc":"2.0","id":1,"result":{"changed":true}}
```

- `sources` has 1 to 20 items, in order of preference. They take the place of the sources of the panel. To keep those as a backup, put them at the end: `channel.get` gives them in `panel_sources`.
- `input_args` accepts the same FFmpeg options as the channel form. `variant` and `audio_variant` choose the quality and the audio of a DASH source.
- `like` is the position, from 1, of a source of the panel. The new source then uses the connection limit and the network options (proxy) of that one. Without it, it has none.
- With `now: false` the channel changes at its next start or failure. With `now: true`, the default, a channel on air restarts its input at once and the viewers stay connected.
- The sources stay until the plugin gives them back, is turned off or leaves the server, or an admin edits the sources of the channel. A restart of bs-node or of the plugin keeps them.
- They exist only on this server. The panel still shows its own list, and the log of the channel says which plugin changed it. The filter `stream.url` is not called for them.
- A channel takes sources from one plugin at a time. 24/7 channels refuse, and channels in direct mode are not here.
- `channel.stop` stops the channel until somebody opens it or starts it.

The program gets events, in order, one at a time, each with 5 seconds to answer:

- `channel.status`: a channel started, failed, came back, changed its source or stopped. `data` has `stream_id`, `state`, `source_index`, `error` and `reason`.
- `channel.sources_cleared`: an admin edited the sources, or the channel left this server. `data` has `stream_id`. The sources of the plugin are gone.

An event that is not answered is not sent again. After a start, ask `channel.list` for the state of now.

`init` also brings `ffmpeg` and `ffprobe`, the paths of the default build of the server. The program can run them with any option and offer the result to a channel on an address such as `http://127.0.0.1:9000/7.ts`.

During a gradual update of bs-node, the new version starts with a copy of `BS_DATA_DIR` (up to 1 GiB for each plugin) and of the sources, taken when the update starts. The old version keeps running the plugin until its last viewer leaves, so for a while there are two copies of the program, each with its own channels.

### Use the panel from the server

From Bitstream 0.9.0, on the panel and on the server. With the permission `servers:panel`, shown at install, the program on the server uses the storage of the plugin in the panel and sends messages to its screen. The backend is not in the way, and a plugin without a backend can do it too.

| Call | Does |
|---|---|
| `kv.get`, `kv.set`, `kv.delete`, `kv.list` | The same storage as the backend, with the same limits. |
| `screen.send` | `{"data": <JSON>}`: a message to the open screens of the plugin, which get it with `sdk.servers.onMessage` within about 2 seconds. |

```json
{"jsonrpc":"2.0","id":2,"method":"screen.send","params":{"data":{"stream_id":7,"progress":50}}}
{"jsonrpc":"2.0","id":2,"result":{}}
```

- All the servers share the storage, and the last write stays. Put `node_id` of `init` in the key of what belongs to one server.
- When the panel is away the call fails with the code `-32001`: try again later. What the program needs to go on working belongs in `BS_DATA_DIR`.
- Up to 3000 calls a minute on each server, 32 at the same time.
- A message has up to 64 KiB. The panel keeps the last 200 for 10 minutes, and a screen gets only what comes after it opens. Keep in `kv` what must not be lost.
- The backend can also use `screen.send`.
- Calls need Linux 5.13 or newer on the server, which isolates the program.

### A new URL for a source

Some source URLs stop working after a while, for example when a token expires. With the filter `stream.url`, a plugin gives a new one. Needs Bitstream 0.7.0 and the permission `streams:write`. An older panel refuses to install the plugin.

An admin turns on **URL from a plugin** in the source and chooses the plugin. Only that plugin is called.

1. The source does not open, or stops while on air. The channel waits for the plugin.
2. The plugin returns a URL. The panel saves it in the source, in place of the old one, and the server opens it.
3. The new URL fails within 10 seconds, or the plugin gave none, failed or took too long: the channel goes to its next source.

If the new URL plays for more than 10 seconds and fails later, the plugin is called again.

```json
{"jsonrpc":"2.0","id":9,"method":"filter","params":{"hook":"stream.url","data":{"stream_id":101,"source_id":880,"name":"News","kind":"live","position":0,"node_id":1,"url":"https://example.com/live.ts?token=old","error":"http 403","reason":"forbidden","attempt":1}}}
{"jsonrpc":"2.0","id":9,"result":{"data":{"url":"https://example.com/live.ts?token=new"}}}
```

- `url` is the saved URL that failed. `position` 0 is the first source. `attempt` counts the calls since the source last played for 10 seconds.
- `{"url": null}` is a normal answer. An error or a timeout is shown in the plugin, and the channel goes to its next source. It does not count for the [automatic shutdown](#health-and-safety).
- Many sources can fail together. Answer calls in parallel. The panel makes up to 50 at a time.
- With warm backup, the backup goes on air at once and the plugin is called in the background.
- While a channel plays from a later source, the plugin is called for the better one at most every 5 minutes.
- The server needs bs-node 0.7.0. Channels in direct mode and 24/7 channels do not call the filter.

To turn it on for many sources, or to replace many URLs, call `PATCH /streams/sources`:

```json
{"jsonrpc":"2.0","id":1,"method":"api","params":{"method":"PATCH","path":"/streams/sources","body":{"items":[{"id":880,"url_module":"hello","url_module_on":true},{"id":881,"url_module_on":false},{"id":882,"url":"https://example.com/live.ts"}]}}}
```

- Up to 1000 sources per call. A field left out stays as it was.
- `GET /streams` lists the sources with their ids. The ids change when an admin saves the channel: ids that are gone come back in `missing` and the others are saved.
- An invalid value refuses the whole call.
- Channels on air are not restarted. They use the new values the next time the source opens.

## Events

Events are sent after the change is saved, at least once. After a crash the same event can arrive twice: dedupe with `id`.

Declare the ones you want in `hooks.events`, with the permission in `permissions`. The ones marked 0.7.0 need that Bitstream version: an older panel refuses to install the plugin.

| Type | When | Permission | Since |
|---|---|---|---|
| `line.created` | A line was created | none | |
| `line.renewed` | A line was renewed with a package | `lines:read` | 0.7.0 |
| `line.updated` | A line was edited. `fields` lists what changed. | `lines:read` | 0.7.0 |
| `line.enabled`, `line.disabled` | A line was turned on or off | `lines:read` | 0.7.0 |
| `line.banned`, `line.unbanned` | An admin banned a line or lifted the ban | `lines:read` | 0.7.0 |
| `line.deleted` | A line was deleted | `lines:read` | 0.7.0 |
| `line.expiring` | A line ends in 7, 3 or 1 days (`days`) | `lines:read` | 0.7.0 |
| `line.expired` | The time of a line ended | `lines:read` | 0.7.0 |
| `connection.started`, `connection.ended` | A viewer started or stopped watching on a server | `connections:read` | 0.7.0 |
| `connection.limit` | A viewer was refused: the line has all its connections in use. At most once a minute per line. | `connections:read` | 0.7.0 |
| `stream.failed` | A node reports a stream in error | none | |
| `stream.failover` | A stream moved to a backup source | none | |
| `stream.recovered` | A stream that failed plays again | `streams:read` | 0.7.0 |
| `node.offline`, `node.online` | A server is offline for a minute or more, and when it is back | `nodes:read` | 0.7.0 |
| `ticket.created`, `ticket.replied` | A ticket was opened or answered | `tickets:read` | 0.7.0 |
| `user.credits` | An admin or reseller added or took credits | `users:read` | 0.7.0 |
| `movie.created`, `series.created`, `episode.created` | One was added by hand or through the API | `vod:read` | 0.7.0 |
| `import.done` | A list import ended and changed something | `vod:read` | 0.7.0 |
| `backup.done`, `backup.failed` | A backup ended | `backups:read` | 0.7.0 |

The data of each event is in the [module contract](https://github.com/bitstreamott/spec/blob/main/modules/README.md#events). Line events have `line_id`, `username`, `owner_id`, `package_id`, `exp_date`, `max_connections` and `trial`. `line.deleted` has only the first two. For more, such as the phone of the client, ask the admin API with `api`.

- An admin who types a new date in the form sends `line.updated`, not `line.renewed`.
- `line.expiring` and `line.expired` are for lines that are on. Each is sent once. A line created with less than 7, 3 or 1 days does not get that warning.
- `connection.*` events can be many. Declare them only if you use them.
- Every event has `module`: the id of the plugin whose `api` call caused it, or null. A plugin that edits lines on `line.updated` must skip its own changes, or it never stops.

Answer `{}` to acknowledge. An error or no answer means the control sends it again later. Events wait in the Redis stream `bs:mod:events` (kept 24 h, trimmed to about 50 000 entries).

## Routes

| URL | Who can call | Sent to the module as |
|---|---|---|
| `/api/v1/modules/<id>/api/<path>` | signed in admins and API keys with `modules:read` | `http` with `user` set, `client: false` |
| `/m/<id>/<path>` (client port) | anyone, if the module has `client_routes` | `http` with `user: null`, `client: true`, `ip` |

The module answers `{status, headers, body}`. When it is not running the panel answers `503 module_unavailable`. Client routes get the client API rate limit. A line named `m` loses the short `/m/<pass>/<id>` URL form; its other URLs keep working.

## Jobs

`jobs: [{"name": "tick", "cron": "*/5 * * * *"}]`. Cron fields: minute, hour, day, month, weekday, with `*`, `a`, `a-b`, lists and `/step`. Times use the panel timezone (Settings, General). Each run takes a Redis lock (`bs:mod:job:<id>:<name>:<minute>`), so a job runs once per matching minute.

### Schedules made by the plugin

The jobs of the manifest are fixed. To create, change, pause or delete a schedule while the plugin runs, for example one per account, call the panel. Needs Bitstream 0.7.0.

```json
{"jsonrpc":"2.0","id":1,"method":"cron.set","params":{"name":"sync_7","cron":"0 4 * * *","data":{"account":7}}}
```

| Method | Does |
|---|---|
| `cron.set` | Creates the schedule, or replaces it when the name exists. `"enabled": false` pauses it. Answers `next_run_at`. |
| `cron.list` | All schedules of the plugin, with the next run, the last run and its error. |
| `cron.delete` | Deletes one by `name`. |

At the time, the plugin gets a `job` call with the `name` and the `data` it saved. It has 60 s to answer: for longer work, answer first and go on after.

- Up to 100 schedules per plugin and 64 KiB of `data` each.
- Names use `a-z`, `0-9` and `_`, up to 32 characters, and cannot repeat a job of the manifest.
- Schedules survive restarts and updates. Uninstalling deletes them, unless the admin keeps the data.
- Nothing runs while the plugin is off, and missed runs are not made up later.
- A run that fails or times out counts for the automatic shutdown after 5 failures in a row.

## Channels and viewers

A plugin sees and restarts channels with the `api` callback. The manifest declares the permissions: `streams:read`, `streams:write` and `connections:read`.

| To | Call | Permission |
|---|---|---|
| List the channels somebody watches | `GET /streams?watched=true` | `streams:read` |
| List the channels nobody watches | `GET /streams?watched=false` | `streams:read` |
| Filter by category or server, busiest first | `GET /streams?category_id=4&node_id=1&sort=-clients` | `streams:read` |
| See one channel: `health.clients`, `health.state`, `health.uptime_s` | `GET /streams/{id}` | `streams:read` |
| See who watches a channel | `GET /connections?content_kind=live&content_id={id}` | `connections:read` |
| Restart one channel and wait for the answer | `POST /streams/{id}/restart` | `streams:write` |
| Change many sources: URL and the plugin that gives it | `PATCH /streams/sources` | `streams:write` |
| Restart many channels, by id or by category | `POST /streams/restart` | `streams:write` |
| See the restarts that wait or failed | `GET /streams/restarts` | `streams:read` |
| Start or stop a channel | `POST /streams/{id}/start`, `POST /streams/{id}/stop` | `streams:write` |

`watched`, `POST /streams/restart` and `GET /streams/restarts` need Bitstream 0.7.0. This restarts the channels of category 4 that nobody watches:

```json
{"jsonrpc":"2.0","id":1,"method":"api","params":{"method":"POST","path":"/streams/restart","body":{"category_id":4,"watched":false}}}
```

- Give `ids` (up to 1000) or `category_id`, one of them.
- The answer comes at once, with the channels in the queue (`queued`) and the others with the reason (`skipped`). The panel restarts a few at a time.
- Without `watched`, every channel on air of the list restarts, and its viewers see a cut.
- `"ffmpeg_only": true` changes only the ffmpeg process, and viewers are not cut. The server needs bs-node 0.7.0.
- With `"watched": false`, the panel checks again when the turn of the channel comes. If somebody started to watch, it does not restart.
- A stopped channel stays stopped.

### Write in the log of a channel

The channel page shows **Recent logs**. A plugin writes there with `log` and the id of the channel in `stream_id`:

```json
{"jsonrpc":"2.0","method":"log","params":{"level":"info","msg":"New link received","stream_id":101}}
```

The line appears with the name of the plugin: `My plugin: New link received`.

- The manifest needs the permission `streams:write`.
- `level` is `debug`, `info`, `warn` or `error`.
- It works in the backend and in the part that runs on servers. On a server, the channel must be one of that server.
- Up to 10 lines per second for each plugin. The log keeps the last 500 lines of the channel, for 24 hours.
- A line that cannot go to the channel goes to the module log. On a server, it goes to the log of bs-node.
- Do not write passwords or full source URLs: staff who can see the channel read this log.
- It needs Bitstream 0.7.0. An older panel or server ignores `stream_id`.

## Notices

A plugin tells the admins about something with a notice. It shows in the bell of the top bar and on the Alerts page. Needs Bitstream 0.7.0.

```json
{"jsonrpc":"2.0","id":1,"method":"notice.set","params":{"key":"sync_7","level":"critical","title":{"en":"Account 7 did not sync","pt-BR":"A conta 7 não sincronizou"},"body":"The provider refused the password.","link":"/ext/hello"}}
```

| Field | What |
|---|---|
| `key` | Your name for it, up to 32 characters of `a-z`, `0-9` and `_`. The same key replaces the notice. |
| `level` | `info` (default), `warning` or `critical`. |
| `title`, `body` | A text, or texts by language with `en`. Up to 200 and 1000 characters. `body` is optional. |
| `link` | Page of the panel to open, such as `/ext/hello` or `/lines/12`. Optional. |
| `ttl_s` | Seconds until it goes away by itself. Default 30 days, at most 90. |

- Call `notice.clear` with the `key` when the problem is over.
- Setting the same notice again does not mark it as unread. A different text does.
- An admin can remove a notice. It comes back if the plugin sets it again.
- Up to 50 notices per plugin. They are hidden while the plugin is off and deleted when it is uninstalled.

## Storage (KV)

| Limit | Value |
|---|---|
| Key | up to 200 characters |
| Value | any JSON, up to 4 MiB |
| Keys per module | 100 000 (10 000 before Bitstream 0.9.0) |

`kv.list` gives the keys in order, up to 1000 at a time. From Bitstream 0.9.0, it can be read in pages:

```json
{"jsonrpc":"2.0","id":3,"method":"kv.list","params":{"prefix":"notes:","limit":100}}
{"jsonrpc":"2.0","id":3,"result":{"items":[{"key":"notes:1","value":"..."}],"next":"notes:1"}}
```

- `next` is empty on the last page. Otherwise send it as `after`, with the same `prefix`, to get the next page.
- With `limit` (1 to 1000), or from a server, a page also ends near 8 MiB, so it can have fewer items than `limit`.
- `"keys_only": true` leaves the values out.

Data stays on upgrade. On uninstall the admin chooses to keep it or delete it. Modules cannot run SQL: a module with the control's database access could read every table.

On upgrade, `init` gets `data_version_from` (the old `data_version`). Migrate your keys there before you answer. It is `null` on a fresh install.

## Settings

`settings` is a JSON Schema subset. The panel draws a form from it and checks values before saving.

```json
{
  "type": "object",
  "properties": {
    "prefix": { "type": "string", "title": "Name prefix", "maxLength": 20, "default": "" },
    "limit": { "type": "integer", "title": "Limit", "minimum": 0, "maximum": 10, "default": 3 },
    "mode": { "type": "string", "enum": ["fast", "safe"], "default": "safe" },
    "on": { "type": "boolean", "title": "Turn on", "default": true }
  }
}
```

Supported: `type` (`string`, `number`, `integer`, `boolean`), `title`, `description`, `default`, `enum`, `minimum`, `maximum`, `maxLength`. Settings are stored in plain text: do not put passwords or tokens there.

## Frontend

`ui/index.js` is one ES module. The panel loads it after an admin signs in, with Subresource Integrity, from `/api/v1/modules/<id>/ui/<sha256>.js`. The CSP stays strict: no inline scripts, no `eval`.

- Do not bundle Vue. Use the panel's copy at `window.bitstream.vue` (the hello example has a 10 line Vite plugin for this). Templates must be precompiled.
- The panel's Tailwind only has the classes the panel itself uses. Prefer inline styles or `sdk.ui` components.
- A frontend module runs with the signed in admin's power. The scoped `sdk.api` is a guardrail, not a security boundary.

```js
window.bitstream.register('hello', (sdk) => {
  sdk.page({ id: 'index', label: 'nav', component: HelloPage })
})
```

The `sdk` object:

| Member | What |
|---|---|
| `id`, `sdkVersion` | Module id, SDK version (1). |
| `vue` | The panel's Vue. |
| `settings` | Current settings values. |
| `t(key, params)` | Your `i18n` strings (`mod.<id>.<key>`). |
| `api.get/post/put/patch/delete(path, ...)` | Your routes, `/api/v1/modules/<id>/api/<path>`. |
| `api.admin.get(path, query)` | Read-only admin API calls allowed by your `*:read` permissions. |
| `servers.list()` | The servers of the module, with `id`, `name`, `state` and `error`. Needs Bitstream 0.9.0, as the next two. |
| `servers.call(name, data, {node?, timeoutMs?})` | Runs one of `servers.calls` on a server, or on all of them, and returns one result per server. Up to 25 s. |
| `servers.onMessage(fn)` | Calls `fn` with each message sent with `screen.send`: `node_id`, `at` and `data`. Ends with the component that asked, or with the function it returns. |
| `ui` | Panel components: Badge, Button, Checkbox, EmptyState, Input, PageHeader, Progress, Select, Sheet, Skeleton, Switch and their parts. |
| `confirm`, `toast`, `useFormat` | The panel confirm dialog, short messages, and numbers and dates in the panel language. |

Slots. Labels and titles are keys of your `i18n` strings, or plain text:

| Call | Shows |
|---|---|
| `sdk.page({id, label, component, icon?})` | Menu item and page at `/ext/<id>` (`id: 'index'`) or `/ext/<id>-<page id>`. |
| `sdk.menu({label, description?, icon?, layout?})` | Puts all your pages under one menu item, with their own menu inside. See [Menu inside the plugin](#menu-inside-the-plugin). Needs Bitstream 0.7.0. |
| `sdk.dashboardWidget({id, title, component})` | A card on the admin dashboard. |
| `sdk.detailSection('stream', {id, title, component})` | A section on the channel editor. The component gets `entityId`. |
| `sdk.tableColumn('lines', {id, header, value(row)})` | A column in the lines table. `value` returns text and may read reactive state. |
| `sdk.rowAction('lines', {id, label, icon?, bulk?, when?(row), run(ids)})` | An item in the menu of each client. See [Actions on a list](#actions-on-a-list). Also for `'streams'`. Needs Bitstream 0.7.0. |
| `sdk.formField('line', {id, label, description?, component?, load?(id), save(id, value)})` | A field on the line form. Without `component` it is a text input. `save` runs after the line is saved. |
| `sdk.formField('stream', {id, label, description?, component?, load?(id), save(id, value)})` | A field on the channel form, in the Sources section. `save` runs after the channel is saved. |
| `sdk.sourceField({id, label, description?, options?, component?, when?(source), load?(source), save(source, value)})` | A field on each source of a channel, next to its headers. `save` runs for every source after the channel is saved. |

### Menu inside the plugin

Without `sdk.menu`, each page is a separate item in the side menu of the panel. With it, the plugin has one item, and its pages show in a menu inside the plugin:

```js
sdk.menu({ label: 'nav', description: 'about', layout: 'side' })
sdk.page({ id: 'index', label: 'overview', component: Overview })
sdk.page({ id: 'accounts', label: 'accounts', component: Accounts })
```

- `layout: 'side'` (default) puts the menu on the left, like the Settings page. `layout: 'top'` puts it in a row above the page. On phones both are a row that scrolls sideways.
- The items follow the order of the `sdk.page` calls. The menu item of the plugin opens the first one.
- Each page keeps its own address.
- The panel shows `label` and `description` as the title above the pages, so do not repeat the plugin name in them.
- An older panel has no `sdk.menu`. Call it as `sdk.menu?.(...)` to keep the plugin working there: the pages become separate items.

### Actions on a list

`sdk.rowAction` adds an item to the menu of each row in the list of clients (`'lines'`) or channels (`'streams'`). With `bulk: true` it is also a button when rows are selected.

```js
sdk.rowAction?.('lines', {
  id: 'charge',
  label: 'charge',
  bulk: true,
  when: (row) => !row.is_trial,
  run: (ids) => sdk.api.post('charge', { ids }),
})
```

- `run` always gets a list of ids, also for one row. The panel shows the error when it fails and refreshes the list when it ends.
- `when` hides the item on some rows. It does not run for the selected ones: check them in your backend.
- `component`, instead of `run`, opens a dialog with your own component. It gets the prop `ids` and emits `close`.
- Only admins see these actions.

### Fields

Fields (`formField`, `sourceField`):

- `options` makes a select: a list of `{value, label}`, or a function that returns a promise of one.
- `component` shows your own HTML. It gets `modelValue` and emits `update:modelValue`. With an empty `label` only the component shows.
- Without both, the field is a text input.

In `sourceField`, `source` is `{streamId, sourceId, position, url, probe}`. `probe` is the last test made on the page. A component gets it as the prop `source`. `when` limits the field to some sources. The panel gives sources a new `sourceId` on every save, so keep your data by `streamId` and `url`: the `stream.source` filter gets the same two.

```js
sdk.sourceField({
  id: 'profile',
  label: 'profile',
  options: () => sdk.api.get('profiles'),
  when: (source) => source.url.includes('.mpd'),
  load: (source) => sdk.api.get('source', { stream: source.streamId, url: source.url }),
  save: (source, value) => sdk.api.put('source', { stream: source.streamId, url: source.url, value }),
})
```

Disabling the module removes all of it at once.

## Signing

- Every package is signed by Bitstream. The panel has the public keys built in and no setting changes them.
- `signature` covers `module.json`, which pins every file by hash. A package without our signature is refused.

## Health and safety

- The Modules page shows state, restarts, calls, errors, timeouts, p95 latency, the last error and the last 500 log lines (24 h).
- After 5 failures in a row (crash, timeout or error) the module is turned off and the reason is shown. Fix it, then enable it again.
- Safe mode loads no module at all: no process, hook, route or frontend. Turn it on from the Modules page, or set `BS_MODULES_SAFE_MODE=1` and restart bs-control when the panel does not open.
- Every install, upgrade, enable, disable, settings change and uninstall is in the audit log.
- Optional `modules.user` (Linux) runs modules as another system user, so they cannot read control files.
- Nodes run nothing. Node events reach modules through the control.
