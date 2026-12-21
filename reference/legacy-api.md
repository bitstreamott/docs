# Legacy API (XUI)

The legacy API lets software written for the XUI.one admin API, such as billing panels, work with Bitstream without changes. It accepts the same URLs, parameters and actions, and answers with the same envelopes, column names and value formats. It covers the actions these clients use in practice, not the whole XUI API.

For new integrations, use the [Admin API](./admin-api.md) with a normal key (see [API keys and request signing](../guides/api-keys.md)).

## Turn it on

1. In the panel, open **Security**, **API keys**. In the **Legacy API (XUI)** block, click **Create key**.
2. Pick a name, the permissions the client needs, the allowed IPs and, if you want, an expiry date.
3. Save. The panel shows the key once, and the URL of that key in a separate field. Copy both now.
4. In the client, enter the URL and the key, as you would for an XUI panel.

The first legacy key turns the legacy API on. The **Legacy API (XUI)** block shows its state, the supported actions and the list of legacy keys. An admin can turn the whole legacy API off there.

Each legacy key has its own access code, so its own URL: `https://<panel host>/<access code>/`. A key works only under its own code. The list shows the URL of each key. **New code** gives one key a new code: its old URL stops working at once and only the client of that key needs the new URL. The key itself and the other keys stay the same. Access codes are separate from the panel access code. While the legacy API is off, every legacy URL answers like any unknown path.

From the admin API: `GET /legacy-api` returns the state and the hosts, and `PATCH /legacy-api` with `{"enabled": false}` turns it off (an admin with `settings:write`, signed in to the panel). To create a legacy key, send `"kind": "legacy"` to `POST /api-keys`; the answer has its `access_code`. `POST /api-keys/{id}/rotate-code` gives one key a new code.

## URL format

```
GET  https://<panel host>/<access code>/?api_key=<key>&action=<action>&<parameters>
POST https://<panel host>/<access code>/   (form body, same parameters)
```

- The paths `/<code>/`, `/<code>/index.php` and `/<code>/api.php` are accepted.
- Query string and form body (urlencoded or multipart) are merged. The body wins when a name is in both.
- Lists use PHP brackets: `access_output[]=1&access_output[]=2`. `bouquets_selected` is a JSON array in one parameter: `[1,2]`.
- Tables take `start`, `limit` (0 or missing means 50), `order[0][dir]` and `search[value]`.
- Dates (`exp_date`) are accepted as `2026-11-29 23:59`, `29-11-2026 23:59`, RFC 3339 or unix seconds. Dates without a zone use the panel timezone. Empty, `0` or `no_expire` means the line never expires.

Example:

```bash
curl -s "https://panel.example.com/k3v9q2m8x1pa/?api_key=$KEY&action=get_line&id=101"
```

## Answers

Every answer is HTTP 200 with a JSON body.

| Case | Body |
|---|---|
| Success | `{"status":"STATUS_SUCCESS"}`, with `"data"` when there is a row |
| Not found, or not yours | `{"status":"STATUS_FAILURE"}` |
| Bad, revoked or expired key, IP not allowed | `{"status":"STATUS_FAILURE","error":"Invalid API key."}` |
| Unknown action | `{"status":"STATUS_FAILURE","error":"Invalid action."}` |
| Permission missing on the key | `{"status":"STATUS_NO_PERMISSIONS"}` |
| Refused input | `{"status":"STATUS_<CODE>","error":"<reason>"}` |
| Table lists | `{"status":"STATUS_SUCCESS","data":[...],"recordsTotal":N,"recordsFiltered":M}` |
| "Get all" lists | a plain JSON array |

Codes for refused input: `STATUS_EXISTS_USERNAME`, `STATUS_INVALID_DATE`, `STATUS_INVALID_INPUT`, `STATUS_INVALID_PASSWORD`, `STATUS_INVALID_EMAIL`, `STATUS_INVALID_USERNAME`, `STATUS_INVALID_PACKAGE`, `STATUS_INSUFFICIENT_CREDITS`.

Rows use XUI column names. Every value is a string, dates are unix seconds, and JSON columns (`bouquet`, `allowed_outputs`, `groups`) are JSON text. Ids are the panel's own ids. Output formats use XUI ids: 1 is HLS, 2 is MPEG-TS.

## Permissions

A legacy key holds only `legacy:*` permissions. Each one also needs the matching normal permissions on the key owner's group. `user_info` needs no permission.

| Permission | Actions | Who may grant it |
|---|---|---|
| `legacy:lines:read` | get_line, get_lines | admins, resellers |
| `legacy:lines:write` | create_line, edit_line, delete_line, enable_line, disable_line, ban_line, unban_line | admins, resellers |
| `legacy:users:read` | get_user, get_users, get_groups, get_group, user_logs | admins, resellers |
| `legacy:users:write` | create_user, edit_user, enable_user, disable_user, delete_user, adjust_credits | admins, resellers |
| `legacy:catalog:read` | get_packages, get_package, packages, get_bouquets, get_bouquet, get_categories, get_category, get_servers; get_streams and get_server_stats for admin keys | admins, resellers |
| `legacy:connections:read` | live_connections, activity_logs | admins, resellers |
| `legacy:connections:kill` | kill_connection | admins, resellers |
| `legacy:streams:control` | start_stream, stop_stream | admins |
| `legacy:epg:reload` | reload_epg | admins |
| `legacy:logs:read` | login_logs, credit_logs, get_blocked_ips | admins |
| `legacy:postgresql_query` | mysql_query | the Owner, or a role with `roles:delegate` |

A key acts as its owner and never does more than the owner's group allows. A reseller's key sees only that reseller and its sub-resellers.

## Security

- A legacy key is 32 letters and digits. It is stored only as a hash and works only on the legacy URL. Normal `bsk_` keys do not work there, and legacy keys do not work on the admin API.
- **Allowed IPs**: fill in the IP of the server that runs the client. A call from another IP answers "Invalid API key.". Empty allows any IP.
- Expiry and revocation are checked on every call. To replace a key, rotate it on the API keys page.
- Each key may make 600 calls per minute. An IP that sends 20 invalid keys is refused for 15 minutes.
- Every change is written to the audit log with the key that made it.
- Answers never contain password hashes or API keys.

## Actions

### Lines

| Action | Parameters | Answer |
|---|---|---|
| `get_line` | `id` | `data`: the line |
| `get_lines` | `start`, `limit`, `search[value]`, `reseller` (owner id), `filter` (1 active, 2 disabled, 3 banned, 4 expired, 5 trial, 6 restreamer, 8 expiring within 14 days), `order[0][dir]` | table |
| `create_line` | `username`, `password` (random when missing), `member_id`, `package_id`, `max_connections`, `exp_date`, `bouquets_selected`, `access_output[]`, `enabled`, `admin_enabled`, `is_trial`, `is_restreamer`, `admin_notes`, `reseller_notes`, `allowed_ips[]`, `allowed_ua[]`, `forced_country` | `data`: the new line |
| `edit_line` | `id` plus any field of `create_line` | `data`: the line |
| `delete_line`, `enable_line`, `disable_line`, `ban_line`, `unban_line` | `id` | status only |

`edit_line` changes only the fields sent. `admin_enabled` 0 means banned. For reseller keys `admin_notes` and `last_ip` are empty.

### Resellers and credits

| Action | Parameters | Answer |
|---|---|---|
| `user_info` | none | `data`: the key owner, `permissions`: its group |
| `get_user` | `id` | `data`: the user |
| `get_groups` | none | bare list of user groups (`group_id`, `group_name`, `is_admin`, `is_reseller`, ...). A reseller sees only its own group. |
| `get_group` | `id` | `data`: the group |
| `get_users` | `start`, `limit`, `search[value]`, `filter` (-1 on, -2 off, or a group id), `reseller` (owner id), `order[0][column]`, `order[0][dir]` | table of resellers, as XUI: `member_group_id, id, status, notes, owner_id, credits, username, email, ip, date_registered, last_login, owner_username, is_reseller, user_lines, group_name, ...`. A reseller key sees its own tree. |
| `enable_user`, `disable_user`, `delete_user` | `id` (a reseller you manage, never an admin account) | status only. `delete_user` gives the balance back to the parent and is refused while the reseller has lines. |
| `user_logs` | `start`, `limit`, `search[value]`, `range` (`2026-12-01 - 2026-12-21`), `reseller`, `filter` (new, extend, edit, enable, disable, delete, adjust_credits), `order[0][column]`, `order[0][dir]` | table: `id, owner, line_label, text, cost, credits_after, date, ...`. What resellers did, with the credits it cost. |
| `create_user` | `username`, `password`, `email`, `member_group_id`, `owner_id`, `status`, `notes`, `credits` | `data`: the new user |
| `edit_user` | `id`, `username`, `email`, `status`, `notes`, `credits` | `data`: the user |
| `adjust_credits` | `id`, `credits` (added, negative takes away), `reason` | status only |

In `edit_user`, `credits` is the new balance and the difference goes to the credit ledger. A reseller key moves the credits from its own balance.

### Catalog

| Action | Parameters | Answer |
|---|---|---|
| `get_packages` | none | array of packages. Reseller keys see the packages their group sells. |
| `get_package` | `id` | `data`: the package |
| `packages` | none | `data`: the packages that sell a subscription or give a trial (XUI's reseller API name) |
| `get_bouquet` | `id` | `data`: the bouquet |
| `get_category` | `id` | `data`: the category, of any type |
| `get_servers` | none | array of servers online in XUI's `servers` layout. Reseller keys see `Server #id` as the name. |
| `get_server_stats` | `server_id` (the first server online when missing) | `data`: CPU, memory, disk, network, uptime, connections and channel counts of the server, in XUI's layout. Admin keys. |
| `get_bouquets` | none | array of bouquets |
| `get_categories` | none | array of live categories |
| `get_streams` | `start`, `limit`, `search[value]`, `category`, `stream_id`, `server` | table, one row per channel |

### Channels, EPG and connections

| Action | Parameters | Answer |
|---|---|---|
| `start_stream`, `stop_stream` | `id`, `server_id` | status only |
| `reload_epg` | `id` or `epg_id` (all enabled sources when missing) | status only |
| `live_connections` | `start`, `limit`, `user_id` (line), `stream_id`, `server_id`, `order[0][dir]` | table |
| `kill_connection` | `activity_id` (or `uuid`) from `live_connections` | status only |
| `activity_logs` | `start`, `limit`, `search[value]`, `range`, `user_id` (line), `stream_id`, `server_id`, `order[0][column]`, `order[0][dir]` | table of finished sessions: `activity_id, user_label, stream_name, server_name, player, user_ip, country, date_start, date_end, duration, container, is_restreamer, ...`. A reseller key sees its own lines. |

### Logs

| Action | Parameters | Answer |
|---|---|---|
| `login_logs` | `start`, `limit`, `search[value]`, `order[0][dir]` | table |
| `credit_logs` | `start`, `limit`, `search[value]`, `range`, `reseller` (target or giver id), `order[0][column]`, `order[0][dir]` | table: `id, admin_id, owner_username, target_id, target_username, amount, reason, date, ...`. Credits given by an admin or moved to a sub reseller. |
| `get_blocked_ips` | none | array: `id, ip, notes, date` |

The full list of columns for each answer is in `legacy-api.md` in the spec repository.

## mysql_query

XUI runs any SQL sent in `query`. Bitstream never runs the SQL it receives. With the `legacy:postgresql_query` permission it accepts only these forms on XUI's `lines` and `users` tables, and runs them as safe queries on its own tables:

```
SELECT * | col[, col...] FROM lines|users WHERE cond [AND cond...] [ORDER BY col [ASC|DESC]] [LIMIT n]
UPDATE lines SET col = value[, col = value...] WHERE id = n | id IN (n[, n...])
```

- `cond` is `col = value` or `col IN (value, ...)`.
- Columns in conditions and ORDER BY: lines `id, member_id, username, exp_date, admin_enabled, enabled, admin_notes, reseller_notes, max_connections, is_restreamer, is_trial, is_mag, is_e2, is_stalker, is_isplock, package_id, created_at, last_activity`; users `id, username, email, member_group_id, credits, notes, status, owner_id, date_registered, last_login`.
- UPDATE may set `enabled`, `admin_enabled`, `max_connections`, `exp_date` (unix seconds, 0 or NULL for never), `admin_notes` and `reseller_notes`. Each line is changed like an edit in the panel.
- A SELECT returns at most 10000 rows, limited to what the key may see.
- Anything else (other tables or columns, OR, other operators, functions, subqueries, joins, comments, more than one statement) answers `{"status":"STATUS_FAILURE","error":"Query not supported by the legacy API."}`.

Answer: `{"status":"STATUS_SUCCESS","data":[rows],"insert_id":0}`. An UPDATE returns `"data":[]`.

```
SELECT * FROM `lines` WHERE username = 'client01'
SELECT id, enabled FROM `lines` WHERE id IN (101,102)
UPDATE `lines` SET enabled=0 WHERE id IN (101,102)
```

## Differences from XUI

- `edit_user` does not change `member_group_id` or `owner_id`.
- `create_user` creates resellers only. `member_group_id` is used when it is a reseller group of this panel, otherwise the "Resellers" group.
- `create_user` needs a password of at least 10 characters. Without one, a random password is set.
- A password cannot be changed with a key.
- Credits are whole units. Decimal values are rounded to the nearest unit.
- With a reseller key, `create_line` needs `package_id` and charges its price in credits, like a sale in the panel. It ignores `exp_date`, `admin_notes` and `is_restreamer`: the package decides.
- With a reseller key, `edit_line` with `package_id` (or `package`, as XUI's reseller API sends it) renews the line: one period of the package is added from the later of `exp_date` and now, and its price is charged, as in XUI. Without enough credits nothing changes and the answer is `STATUS_INSUFFICIENT_CREDITS`. `trial=1` is accepted like `is_trial`.
- Trials per day follow the group's limit. 0 is no limit. A trial exists only on packages with trials on.
- `start_stream` and `stop_stream` use `server_id` only when it is one of the channel's servers. Otherwise they act on all of them.
- Output format 3 (RTMP) is not offered and is ignored.
- `force_server_id`, `isp_clear` and device fields are ignored.
- `mysql_query` accepts only the forms above.
