# my-website

Created using Claude AI (because I can't code for shit and don't want to hear some nerds rag on my code)

## How it works

The site is one page, `index.html`. Merging to `main` puts it live at grimmett.au. It also updates itself once a day to refresh the game hours.

### Adding photos

1. Strip the location data from the photo first. This repo is public, so anything inside the file is too, even after you delete it.
2. Put the file in `photos/`.
3. Add it to `photos/photos.json`:

```json
[
  { "file": "sunset.jpg", "title": "Last light", "details": "f/8 · 1/250 · ISO 100" }
]
```

### Game hours

`scripts/steam.mjs` asks Steam for play time and publishes game names and hours only. It needs these repository secrets (Settings → Secrets and variables → Actions):

- `STEAM_API_KEY`: the key from https://steamcommunity.com/dev/apikey
- `STEAM_ID`: the 17-digit Steam ID
- `STEAM_HIDE`: optional, games to leave off, separated by commas

Never put any of these in a file here. Without them, the Games section stays hidden.

GitHub pauses the daily update after 60 days with no changes to the repo. To restart it, open the Actions tab, pick "Update site" and enable it.
