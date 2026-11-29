# Free, with a license

Bitstream is free, and it will stay free. There are no paid plans, no trial and no limits on lines, channels, servers or connections.

Every panel still has a license. It is free, and the panel gets it on its own when you finish the setup wizard.

## Why a free license exists

- **Registration.** The platform knows which panels exist and which version they run. That is how it can tell you about updates and security fixes.
- **Abuse.** The platform can revoke a key that is used for abuse or illegal content, like pirated TV channels.

That is all. The license never counts or limits anything.

## What the panel sends

At setup, and once a day after that, the panel sends:

- its panel ID (a random ID made at install),
- its address (the panel URL),
- its Bitstream version,
- an email, only if you typed one in the wizard or on the **License** page.

Nothing about your clients, lines, channels or viewers is sent.

## Setup needs the license server

The wizard cannot finish until the license is active. If the license server cannot be reached, the wizard says so and nothing is created. Check that the server has internet access and click **Finish setup** again. Trying again is always safe: the same panel always gets the same key.

## Offline never blocks anything

After setup, the panel checks in once a day. If the license server is down or your server is offline, nothing happens: channels play, lines work, and you can create new ones. The **License** page shows the time of the last check and whether it worked.

## When a license is revoked

If the platform revokes a key, the next check-in tells the panel. Then:

- A red banner appears in the panel and the **License** page shows the reason.
- Creating new lines, channels, radios, created channels and imports is refused with the error `license_revoked`.
- Everything that already exists keeps working. Running channels keep playing and existing lines keep watching. You can still edit, renew and delete.

If you think it is a mistake, contact the Bitstream team. When the platform restores the key, the next check-in (or **Activate again** on the **License** page) lifts the block.

## The License page

Open **License** in the menu (or **Settings > License**). It shows the key, the status, when it was activated and the last check. **Activate again** registers the panel again and checks the status right away. You keep the same key.

With the API: `GET /api/v1/license` and `POST /api/v1/license/activate` (scope `license:write`). See the [admin API](/reference/admin-api).

## Plans in the panel are something else

The **plans** (packages) in the panel are what resellers sell to their clients: a duration, a price in credits and a set of bouquets. They have nothing to do with the Bitstream license. See [Categories, bouquets and plans](/guides/bouquets-plans).

## Test labs

`BS_LICENSE_SKIP=1` on `bs-control` lets the wizard finish without a license, and the panel never registers. Use it only for automated tests and offline labs. See [configuration](/reference/configuration#license-on-the-control).

## For the platform

The license server is `bs-license` (`sudo ./deploy/install.sh --role license`). Its admin API issues, lists, revokes and restores keys. See `core/internal/license/README.md` and [configuration](/reference/configuration#bs-license).
