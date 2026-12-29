import os
import time
import requests
from year_cache import YearCache

HEADERS = {"User-Agent": "ReleaseYearFetcher/1.0 ( adriblabla@gmail.com )"}
MIN_INTERVAL = 1.1  # Discogs allows 60 authenticated requests per minute
CACHE = YearCache("discogs_cache.json")
_last_call = 0.0


def discogs_enabled():
    return bool(os.environ.get("DISCOGS_TOKEN"))


def get_discogs_year(song_title, artist_name):
    """Oldest release year Discogs knows for the track; None if not found or unavailable."""
    global _last_call
    if not discogs_enabled():
        return None

    key = f"year|{song_title}|{artist_name}"
    cached = CACHE.get(key)
    if cached != "MISS":
        return cached

    wait = MIN_INTERVAL - (time.time() - _last_call)
    if wait > 0:
        time.sleep(wait)
    _last_call = time.time()

    params = {
        "artist": artist_name,
        "track": song_title,
        "type": "release",
        "per_page": 50,
        "token": os.environ["DISCOGS_TOKEN"],
    }
    response = requests.get(
        "https://api.discogs.com/database/search", params=params, headers=HEADERS
    )
    if response.status_code != 200:
        print(f"Discogs error {response.status_code} for {song_title} - {artist_name}")
        return None  # not cached, so a later run retries it

    years = [
        int(r["year"])
        for r in response.json().get("results", [])
        if str(r.get("year", "")).isdigit() and int(r["year"]) >= 1900
    ]
    result = min(years) if years else None
    CACHE.set(key, result)
    return result
