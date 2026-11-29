# Movie and series details from TMDB

Bitstream can fill posters, summaries, cast, director, genres, dates, rating, country, trailer, backdrops and collection for movies and series from The Movie Database (TMDB). For series it also updates the names, summaries, air dates and pictures of the seasons and episodes you already have.

::: info Attribution
This product uses the TMDB API but is not endorsed or certified by TMDB.
:::

## 1. Get a free key

1. Create a free account at [themoviedb.org](https://www.themoviedb.org/signup).
2. Open your account at [Settings > API](https://www.themoviedb.org/settings/api).
3. Request a developer API key and fill in the short form.
4. Copy the **API Key** (v3) or the **API Read Access Token** (v4). Both work.

## 2. Add it to the panel

Open **Settings > TMDB**, paste the key and save. Bitstream checks the key with TMDB first. A key TMDB refuses is not saved. If TMDB does not answer, the key is saved and checked later.

The key is stored encrypted and is never shown again. The panel only shows its last 4 characters.

Other options:

- **Language**: titles and summaries come in this language. Empty follows the panel language. Texts TMDB does not have in your language come in English.
- **Match new movies and series automatically**: a background job searches TMDB by title and year for items without a TMDB id, for example after an M3U import.
- **Sure enough at**: automatic matches with this score or more (85% by default) are applied. Lower ones wait in a review list.

## 3. Use it

- **In the editor**: click **Find on TMDB**, search by title and year, pick a result. The form is filled. Check it and save. Your name for the item is kept unless it was empty.
- **Refresh from TMDB**: on a saved item with a TMDB id, updates it right away. Empty values on TMDB keep what you had.
- **Many at once**: select movies in the list and click **Refresh from TMDB**. They update in the background.
- **Review**: when automatic matches were not sure, the Movies and Series pages show a banner. Pick the right title, or choose **None of these** and the item is never matched again automatically.

## How it behaves

- Saving a movie or series never waits on TMDB. If TMDB is slow or down, items stay queued and are tried again.
- All requests share one rate limit for the whole panel (Redis key `bs:tmdb:bucket`) and retry with backoff when TMDB says "slow down" or fails.
- Answers are cached for a day (`bs:tmdb:c:*`), so a refresh of the same title does not call TMDB again.
- Images are direct TMDB links (posters 500 px wide, backdrops 1280 px, episode pictures 300 px). Bitstream does not proxy them: TMDB serves them fast, and apps download artwork on their own, so a proxy would only add traffic to your server.
