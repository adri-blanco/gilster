<div align="center">
  <img src="app/assets/logo.png" alt="Gilster logo" width="240" />
  <h1>Gilster</h1>
  <p>Get a song, try to add it to your timeline in the right position. Good luck</p>
</div>

## App

Mobile app built with Expo. It needs a Spotify app, which can be created [here](https://developer.spotify.com/dashboard). Set its client ID as `SPOTIFY_CLIENT_ID` in `app/.env`.

```console
cd app
npm install
npm run ios # or: npm run android
```

## Crawlers setup

Both crawlers share the same dependencies and `.env` file:

```console
cd scraper
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Fill `.env` with the credentials of your own Spotify app. Optionally, add a `DISCOGS_TOKEN` to use Discogs when MusicBrainz is unavailable.

## Spotify crawler

Script that will retrieve all the content from a specific playlist from Spotify. It compares the release year from Spotify and MusicBrainz, and stores the oldest one. This is the solution that had the fewest errors at the end of the process.

To use it, just run:

```console
cd scraper/spotify-scraper
python3 get_from_spotify_playlist.py <playlist-id> <name>
```

It will generate two files: `<name>.json` and `<name>.sql`.

### Interesting playlists

| Playlist             | ID                       |
| -------------------- | ------------------------ |
| Hitster              | `5TOMoP3KEWtRASGeFsksUY` |
| USA Guilty pleasures | `4jKBA77Nr1kzMePxZbGVoD` |
| Hitster bingo        | `46b3PrSVhVEQLnUQVyUPpw` |
| Temazos              | `0i8fEuY6ffN6Ou53BeIcxY` |
| Summer party         | `0UY3oVANXRqflE5QjHhaH4` |

## Wikipedia crawler

In the file `scraper/wikipedia-scraper/gilsterScraper/spiders/extract-year-info.py` update the variable `urls` with the wikipedia pages where you want to retrieve info. They should be similar to [this one](<https://es.wikipedia.org/wiki/Anexo:Sencillos_n%C3%BAmero_uno_de_Hot_100_de_1992_(EE._UU.)>), with a table that contains the info. It will only retrieve the songs that have their own page.

```console
cd scraper/wikipedia-scraper
scrapy crawl year -o output-file.json
```

You'll have a file that would look like the following:

```json
[
  { "song": "Maggie May", "artist": "Rod Stewart", "release": "1971" },
  { "song": "Un beso y una flor", "artist": "Nino Bravo", "release": "1972" },
  ...
]
```

Later, you can retrieve the Spotify info and links with the following command:

```console
python3 get-spotify-info.py output-file.json
```
