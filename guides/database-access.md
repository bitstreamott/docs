# Database and Redis security

**Security, Database and Redis** in the panel. Only an owner can use this page, signed in to the panel (API keys are refused). Every change asks for the password and a 2FA code, so two-factor sign in must be on for that account. Each change is written to the audit log.

This page works when PostgreSQL and Redis run on the same server as the panel. With an [external database](./external-database), manage access where it runs.

## How the panel logs in to PostgreSQL

- **Without a password (default on new installs).** The panel connects over the local socket and PostgreSQL checks the system user of the panel service (`peer`). It works only on this server and there is no password to leak.
- **With a password.** A random password over `127.0.0.1`, kept in `/opt/bitstream/etc/control.env`. Use it when another tool on the same server needs the same login.

The new way is tested before it is saved. The panel restarts after the change. Installs made before this option keep their password until you switch.

## External access by IP

Lets one fixed IP address log in to the database, for reports or a backup tool.

- One IPv4 or IPv6 address only. Ranges and blocks like `/24` are refused.
- **Read only** or **read and write**. Read only cannot change anything. Prefer it.
- Valid for 1, 7, 30, 90 or 365 days, or until removed. The access is removed by itself at the end.
- The password is shown once and is not stored.
- Connections must use TLS (`sslmode=require`). The panel shows the fingerprint of the server certificate so the first connection can be checked.

With at least one access, PostgreSQL listens on every address. Two rules still limit who gets in: `pg_hba.conf` accepts only the listed IP for each login, and the firewall (when on) opens the database port for that IP alone. When the last access is removed, PostgreSQL goes back to localhost only.

New installs put PostgreSQL on port 12458, not 5432, because bots try 5432 all day. `install.sh --pg-port N` picks another port. Installs made before keep their port.

The risks, also shown in the panel:

- the database holds every line, reseller, password hash and setting, and this login can read all of it;
- with read and write, a wrong query can delete data or stop the panel;
- if the IP is shared, everyone behind it can try to log in.

## Redis password

Redis listens on `127.0.0.1` only. Nodes and other servers never reach it. **Create a new password** sets a new random password: Redis takes it at once and keeps open connections, so viewers are not affected. The panel restarts to use it.

## Who does the work

The panel never runs these changes itself. It asks `bs-setupd`, a small root service on a Unix socket that answers only the `bs-control` system user. It checks every value again (one IP, the mode, the end date) before it edits PostgreSQL, `pg_hba.conf`, the firewall or Redis.
