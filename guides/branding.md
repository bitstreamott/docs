# Your brand on the panel

The panel can carry the name, logo and colour of your service. Admins, staff and resellers all see the same brand, because they use the same address and the panel cannot know who is signing in before the login.

Open **Settings > Brand**. Only admins with the `settings:write` permission can change it. The preview on the right shows the new colour before you save.

## What you can change

| Item | Where it shows | Limits |
|---|---|---|
| Service name | Menu, browser tab, login, loading screen | 1 to 128 characters |
| Logo | Login and menu | PNG, WebP, JPEG or SVG, up to 512 KB |
| Symbol | Collapsed menu and browser tab icon | Square image, same formats, up to 512 KB |
| Colour | Buttons, links, menu and the tint of the panel | 8 ready tones or a custom tone |
| Login screen | Layout, title, text, button, notice, footer, background | See below |
| Support contact | Home page of resellers | Up to 200 characters |

Without a logo, the panel shows the first letter of the service name in a square, followed by the name. While the name is still "Bitstream", the panel shows the Bitstream logo.

## Colour

The ready tones are Green, Teal, Blue, Indigo, Purple, Wine, Terracotta and Graphite. The custom tone slider accepts any tone except the yellow and lime range (70 to 130 degrees), where text on the colour is hard to read. Only the tone changes: lightness and contrast stay the same as the default theme, in light and dark mode.

## Login screen

The login screen belongs to your service and does not mention Bitstream.

- **Layout**: Split (background on one side, form on the other), Centered (one card in the middle) or Full background (card over the background).
- **Title**: empty means the service name.
- **Text under the title**, **button text** and a short **notice** under the form (for example your opening hours).
- **Footer**: free text, for example `© Your company`. Empty shows no footer.
- **Background**: PNG, WebP or JPEG up to 2 MB. Without one, the login shows a landscape in your colour.

The forgot password and two step screens use the same layout.

## What stays

Inside the panel, the menu shows a small "Made with Bitstream" line with the version and a link to the project. It cannot be turned off: it is how the project keeps its authorship under the AGPL license. The first run wizard, the welcome tour and this documentation keep the Bitstream name.

## Files and API

The images are stored in the database, so backups carry them and every control replica serves the same files. The type is checked from the file content, not from its name. SVG files are served with a policy that blocks scripts.

The same settings are in the admin API: `GET /api/v1/branding` (public), `PATCH /api/v1/branding`, and `PUT`, `DELETE` and `GET` on `/api/v1/branding/assets/{logo|mark|background}`. See the [Admin API](/reference/admin-api).
