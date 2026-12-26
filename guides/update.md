# Update the panel

The panel looks for a new Bitstream release on GitHub every six hours. It only reads the number of the latest release. It sends nothing about your panel, and it installs nothing by itself.

This needs version 0.6.0 or later. To reach it from an older version, run the installer on the server once.

## Update from the panel

1. Open the dashboard as the owner of the panel. When there is a new version, the **Service status** card says so.
2. Click **What's new** to read the changes, then **Update now**.
3. Enter your password and your 2FA code. Two-factor sign in must be on.

The panel then does this:

1. It makes a backup of the database. If the backup fails, the update stops there and nothing changes.
2. It downloads the release from GitHub and checks every file against its checksum.
3. It installs the new version. The panel restarts for a few seconds and the page comes back by itself.
4. The streaming server on this machine starts the new version next to the old one and moves viewers over little by little. Nobody watching is cut.

System packages are not updated. Use `apt-get upgrade` for that, when a restart of the database is fine for you.

## Other streaming servers

Servers on other machines keep their version and keep working. Update them in **Servers** with [Install over SSH](/guides/install-over-ssh).

## If it does not finish

The card shows the end of the log and a **Try again** button. The full log is on the server:

```bash
journalctl -u bitstream-update
```

You can always update by hand. Run the installer again, as in [Install](/tutorials/install). It keeps your data.

A panel that was not installed with the installer (Docker, for example) cannot update itself.
