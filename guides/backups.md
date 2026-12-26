# Back up and restore

A backup is a full copy of the database: settings, users, lines, the catalog and, if you want, the connection history. It is encrypted with your instance master key.

## Keep the master key safe

Backups are encrypted with `/opt/bitstream/data/control/master.key`. Without that key, nobody can read a backup, and that includes you.

::: danger Copy the master key off the server
Store `master.key` somewhere other than the server, for example in your password manager. It is a binary file of 32 bytes: `sudo base64 /opt/bitstream/data/control/master.key` prints it as text. If the server dies and you only have the backups, you need it to restore.
:::

## Make a backup now

```bash
curl -s -X POST $PANEL/backups \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"include_history": false, "note": "before the upgrade"}' | jq '{id, status}'
```

Connection history can be large. Leave it out unless you need it.

The backup runs in the background. Check it:

```bash
curl -s $PANEL/backups -H "Authorization: Bearer $TOKEN" | jq '.data[] | {id, kind, status, size_bytes, created_at}'
```

`status` goes from `running` to `done` (or `failed` with an `error`). Files are stored under `/opt/bitstream/data/control/backups`.

## Download a backup

```bash
curl -s -o bitstream-backup.bsb $PANEL/backups/12/download -H "Authorization: Bearer $TOKEN"
```

## Back up on a schedule

Scheduled backups are on by default: every day at 04:00 in the panel time zone, keeping the newest 7. In the panel, open **Backups** and use **Automatic backups** to change it. With the API, set the `backups` settings group:

```bash
curl -s -X PATCH $PANEL/settings/backups   -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json'   -d '{"schedule": "0 3 * * *", "keep": 14, "include_history": false}'
```

- `schedule` is a cron expression with 5 fields (minute, hour, day, month, weekday). An empty `schedule` turns it off.
- `keep` is how many scheduled backups to keep, from 1 to 365. Older scheduled backups are deleted. Manual backups are never deleted by the schedule.
- If several controls run, only one of them takes each scheduled backup.

## Send backups to another place

A backup that stays only on the server is lost with the server. The panel can also send each automatic backup to other places. It uses [rclone](https://rclone.org), which the installer puts on the panel server. You can have at most 3 places.

| Service | What you need |
|---|---|
| S3 | A bucket that already exists, an access key and a secret key. For a service other than Amazon, also its address. Amazon needs the region. |
| SFTP | A server, a user, and a password or a private key without a passphrase. |
| Google Drive | Your own client ID and secret, and a token. |
| OneDrive | A token. |
| Dropbox | A token. |

1. Open **Backups**. In **Send backups to another place**, click **Add place**.
2. Choose the service and fill in the form.
3. Set the folder and how many copies to keep there.
4. Type your password, and your 2FA code if you use it, and save.

The panel then writes a small file there, reads it back and deletes it. **Test** does the same at any time.

- Only automatic backups are sent on their own. For any other backup, use **Send** in the list.
- If a place does not answer, the panel tries again after 5 minutes, 30 minutes, 2 hours and 6 hours. Then it stops for that file. A problem in one place does not affect the others or the backup on the server.
- The list of backups shows where each file was sent.
- The panel deletes older automatic backups that it sent there itself. It never deletes any other file. Google Drive and OneDrive keep deleted files in their trash for some time.
- If you change the server, account, bucket or folder of a place, the files in the old one stay, and the panel no longer deletes them.
- Addresses on a private network are refused, as in the other parts of the panel. To use a storage server on your own network, set `BS_FETCH_ALLOW_PRIVATE=1` in `control.env` and restart the panel. This also applies to EPG, playlist and AI addresses.

::: danger The files are useless without the master key
Files are sent encrypted with this panel's `master.key`. The service that stores them cannot read them, and neither can you without the key. The panel never sends the key. Keep a copy of it away from the server, and not in the same place as the backups.
:::

### Connect Google Drive, OneDrive or Dropbox

The panel server has no browser, so you give access from your own computer.

1. Install [rclone](https://rclone.org/downloads/) on your computer.
2. In the panel form, copy the command. It looks like `rclone authorize "dropbox"`.
3. Run it. A browser opens: sign in and allow the access.
4. Copy the text that rclone prints and paste it in the panel.

Google Drive needs your own client ID, because rclone is retiring the one it shares. Follow [the steps in the rclone documentation](https://rclone.org/drive/#making-your-own-client-id), then type the ID and the secret in the form before you copy the command. Publish the app in the Google console: while it is in testing, Google ends the access after 7 days.

The panel renews the access by itself. If you remove the access in your account, or the service ends it, the panel shows that the login was refused. Edit the place and paste a new token.

### SFTP

Click **Check the server**. The panel shows the fingerprint of the server key. Compare it with the one of your server and confirm it. After that the panel sends files only to a server with that key. If you reinstall the server, edit the place and check it again.

### Restore from another place

1. Download the `.bsb` file from the service.
2. In **Backups**, click **Upload backup** and pick the file.
3. Click **Restore**.

On a new server, first put the old `master.key` in place, as explained [below](#upload-a-backup-file).

## Restore

::: warning Restore replaces everything
A restore replaces the whole database. Everyone is signed out and the nodes resync. Bitstream takes a `pre_restore` backup first, so you can undo it.
:::

A restore needs a signed in user, not an API key. You send your password again, and your 2FA code (or a recovery code) when two-step sign-in is on:

```bash
curl -s -X POST $PANEL/backups/12/restore   -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json'   -d '{"confirm": "RESTORE", "password": "your-password", "totp_code": "123456"}'
```

The restore runs in a single transaction. If it fails, the database stays as it was.

| Error | Meaning |
|---|---|
| `400 invalid_password` | Wrong password. |
| `400 totp_invalid` | Wrong or missing 2FA code. |
| `409 backup_not_local` | The file was uploaded with another master key. |
| `429 rate_limited` | More than 5 password tries in 15 minutes. |
| `403 api_key_not_allowed` | You used an API key. Sign in instead. |

## Upload a backup file

You can upload a `.bsb` file you downloaded from this panel, then restore it. Upload also needs a signed in user:

```bash
curl -s -X POST $PANEL/backups/upload   -H "Authorization: Bearer $TOKEN"   -F file=@bitstream-backup.bsb | jq '{id}'
```

::: danger Only backups from this installation can be restored
A backup is sealed with the master key of the panel that made it. If you upload a file with another `master_key` (32 bytes in base64 or hex), the panel keeps it so you can download it again, but restore refuses it with `409 backup_not_local`. This stops anyone with a foreign key from pushing their own data into your panel.
:::

To move a panel to a new server, the new control must run with the old `master.key`, so copy that file to `/opt/bitstream/data/control/master.key` on the new server first. The panel seals its own stored secrets with that key, so the key has to be in place before the new control stores anything. The full move procedure is not tested end to end yet.

The backup and restore steps need `pg_dump`, `pg_restore` and `psql` on the control server. The installer puts them there with PostgreSQL.
