# Permissions and roles (Permissões e perfis)

Give each person on your team only what they need. A **role** (in Portuguese, *perfil*) is a named set of permissions. Every staff account has one role. Resellers are different: they keep their groups and only see their own clients, see [Who can do what for resellers](#resellers).

## The built-in roles

| Role | What it is for |
| --- | --- |
| Owner | Everything, including roles and sensitive settings. It cannot be changed. |
| Administrator | Runs the whole panel, but cannot change roles. |
| Support | Lines, live connections, tickets and logs. |
| Finance | Credits, plans, reseller balances and reports. |
| Content | Channels, movies, series, categories, bouquets and EPG. |
| Operations | Servers, stream status, logs and monitoring. |

The person who ran setup is the Owner. The panel always keeps at least one enabled Owner: you cannot delete, disable or move the last one.

You can change the built-in roles (except Owner), but not rename or delete them. To make your own, open a role and choose **Copy**, or choose **New role**.

## Make a role

1. Go to **Security > Roles**.
2. Choose **New role**, give it a name and a short description.
3. Tick the permissions. Each area has **See** (read) and **Create and change** (write). Use the search box to find one fast.
4. Choose **See as this role** to check the menu that person will get.
5. Save.

Then give the role to someone under **Security > Admins**: create the account or open it and pick the role.

Changes apply at once. The next click of anyone with that role uses the new permissions. They do not need to sign in again.

## Sensitive permissions

Some permissions can hurt the whole panel. They have a red **Sensitive** badge:

- changing settings, domains, Cloudflare and certificates (`settings:write`)
- changing blocklists (`security:write`)
- API keys (`apikeys:read`, `apikeys:write`)
- backups, which are a full copy of your data (`backups:read`, `backups:write`)
- installing modules (`modules:write`)
- managing staff and credits (`users:write`), and roles (`roles:write`, `roles:delegate`)
- the AI assistant, which spends your AI credit (`ai:use`)
- activating the license again (`license:write`)

Only the Owner can put them on a role, or give someone a role that has them. To let another person do that, give their role `roles:delegate`.

## The safety rules

- You can only give permissions you have yourself. This applies to roles and to the role you give a person.
- You cannot change a role, or a person, that has more permissions than you.
- Only an Owner can change an Owner account.
- You cannot change your own role.
- Every role change and every role you give someone goes to the audit log (`role.create`, `role.update`, `role.delete`, `role.clone`, `user.role_assign`), with the permissions added and removed.

The menu hides what a role cannot use, but that is only for comfort. The server checks the permission on every request, and answers `403` when it is missing.

## Roles and API keys share one model

Permissions are the same strings as API key scopes (`lines:read`, `streams:write`, ...). A key can never do more than the role of the person who made it, and when you remove a permission from a role, their keys lose it too. `GET /system/permissions` lists every permission with its area, `read` or `write`, and whether it is sensitive.

The API for roles is `/roles` (list, create, change, delete) and `POST /roles/{id}/clone`. See the admin API reference.

## Who can do what for resellers {#resellers}

Resellers keep their **groups** under **Resellers > Groups & permissions**. The group's switches and permissions are the list of what those resellers can do: sell lines, create sub-resellers, change bouquets, see client IPs, use API keys, and so on. A reseller can only give a sub-reseller a group that allows no more than its own.
