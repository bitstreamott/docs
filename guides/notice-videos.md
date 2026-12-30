# Notice videos

When a channel cannot open, most apps show only an error code. With notice videos the viewer sees a short video that says what happened.

Open **Settings > Notice videos**. Only admins can create and choose videos.

## When a video shows

| Notice | Who sees it |
|---|---|
| Banned account | A banned account that opens a channel |
| Expired account | An account whose plan ended |
| Connection limit | The device that was disconnected because another one opened the account, or a new device that was refused because no screen is free |
| Channel off the air | Everyone on a channel whose sources all failed |

The video repeats and does not count as a connection. A banned, expired or disconnected viewer sees it for up to 10 minutes, on up to 3 devices per account. When you unban, enable or renew the account, the notice ends at once and the app opens the channel again. On a channel off the air it stays until a source works again, then the channel comes back without opening it again.

Movies, episodes, radio stations, DASH and accounts marked as restreamers do not get notice videos. Catch-up recordings do not keep them.

## Built-in videos

Each notice has a built-in video in green, in the default language of the panel. Nothing needs to be set up.

## Make your own

Select **Create video**, choose which notice to start from and change:

- title, text and service name, or a logo in place of the name;
- icon;
- colors: 4 ready sets, or your own background, shapes and text;
- motion: waves, glow, particles or stripes;
- length, from 5 to 15 seconds.

The preview is the video. After you save, a server prepares it once. This takes a few seconds, and then no server has to encode it again.

You can also upload an MP4 of up to 60 seconds and 50 MB. A server converts it to 1280x720.

## Choose where each video plays

- For every channel: the list at the top of **Settings > Notice videos**.
- For one channel: the **Notice videos** section of the channel. "Same as the panel" follows the settings.
- For many channels: **Tools > Mass edit**, field **Notice videos**.

"No video, plain error" turns a notice off. A video in use cannot be deleted: choose another one in its place first.

## After an update

Servers need the version of the node that supports notice videos. Until a server has it, its channels answer with the error as before.
