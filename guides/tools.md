# Use the admin tools

The **Tools** group in the side menu holds the pages that change many items at once: mass delete, mass edit, channel order, stream tools and quick tools. They have extra safety checks.

Every tool needs the `tools:write` permission plus the permission of what it changes, for example `streams:write` for live channels. `tools:write` is sensitive: only the Owner, or a role with `roles:delegate`, can give it. Resellers never see these pages, and the server answers them with 403. Every action is written to the audit log.

## Mass delete

1. Open **Tools > Mass delete** and pick a tab: live channels, created channels, radios, movies, series, episodes, categories, bouquets, EPG sources, lines or resellers.
2. Filter and search the list, tick the items, then click **Delete selected**. Or click **Delete all** at the top to delete every item of that type.
3. The dialog shows the exact count and what goes with the items: episodes of a series, bouquet entries, node assignments, line links, open connections and so on.
4. Type the count shown, enter your password and, with two-step sign-in on, a code.
5. Leave **Back up first** checked. The delete starts only after the backup is done. If the backup fails, nothing is deleted.

The delete runs on the server in batches of 500, one transaction each, and the dialog shows the progress. Live channels are stopped on their nodes first. The same rules as the single delete apply:

- deleting a category keeps its items, they just lose the category;
- deleting an EPG source removes its channels and guide, mapped streams lose the mapping;
- a reseller who still owns lines is skipped and listed at the end; the credits of a deleted reseller go back to the parent.

::: danger There is no undo
A mass delete cannot be undone except by restoring the backup, and a restore replaces the whole database. Keep **Back up first** on.
:::

::: tip Your own account is safe
Admin and staff accounts are never a target, and neither is your own account. The resellers tab lists resellers only.
:::

Only one mass delete runs at a time. The password check allows 5 tries per 15 minutes.

## Mass edit

1. Open **Tools > Mass edit**, pick a tab (live channels, radios, created channels, movies, series or episodes) and tick the items, or click **Select all matching**.
2. Tick **Change** next to each field you want to change. Fields you leave unticked stay as they are.
3. For bouquets and nodes, choose **Add**, **Remove** or **Replace**. Replace makes the list exactly what you chose.
4. Click **Apply**. The panel sends 1000 items per call and shows the progress.

A change of mode, DASH output or FFmpeg version reaches a running channel at its next start. Tick **Restart running channels now** to apply it at once. Other changes, such as nodes or on-demand, reach the nodes right away.

**Scheduled restart** sets the same schedule on every channel. See [Scheduled restarts](./scheduled-restarts).

**Adult content** marks channels, movies or series as adult even in a non-adult category. A line that hides adult content does not see an item when its category is adult or the item is marked. **Custom SID** sets the same service id on every channel; it does not need to be unique.

**Guide (EPG)** maps channels to a guide:

- **From a pattern**: pick a source and type the XMLTV id, with `{name}` for the channel name and `{id}` for its number, for example `{name}.uk`. Case does not matter.
- **Match by name**: finds the closest guide channel by name in that source.
- **Clear**: the channels lose their guide.

A channel with no match keeps everything as it was and shows in the result as not changed.

Transcoding does not exist in Bitstream, it only copies streams. To fetch TMDB details again, use **Refetch from TMDB** on the movies or series tab.

## Channel order

1. Open **Tools > Channel order** and pick live channels, radios or movies. Pick a category to order only that category.
2. Drag the rows, or use the up and down buttons (also Alt + arrow keys). You can also sort A to Z, by number or by category.
3. Click **Save**. The order is saved in one call.

player_api, get.php and M3U playlists list items in this order, then by bouquet order. Ordering one category keeps its place among the others.

## Stream tools

- **Find and replace in sources** changes a text in every source URL, for example an old provider host for a new one. Filter by type, category or node. Click **Preview** first: it shows how many sources match and a few examples. URLs are shown and audited with the user name, password and path hidden. Running channels switch at their next fallback; restart them to switch now.
- **Move to nodes**, **start**, **stop**, **restart** and **re-probe** work on every channel that matches the filter.

## Quick tools

Each card does one thing and asks before it runs. The ones that delete ask for a typed word, and some ask for your password again.

- Close all connections, or those of a line or a channel.
- Restart all channels, or those on a node.
- Disable or delete expired lines.
- Clear logs and connection history older than a number of days. The audit log is never cleared.
- Flush the panel cache, or rebuild playlists and the guide.
- Unblock every blocked IP.
- Check the health of all channels now.
