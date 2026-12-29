import time
import requests
from year_cache import YearCache

HEADERS = {"User-Agent": "ReleaseYearFetcher/1.0 ( adriblabla@gmail.com )"}
MIN_INTERVAL = 1.1  # MusicBrainz allows at most 1 request per second
CACHE = YearCache("musicbrainz_cache.json")
_last_call = 0.0


class MusicBrainzUnavailable(Exception):
    pass


def _get(url, params, retries=3):
    global _last_call
    for attempt in range(1, retries + 1):
        wait = MIN_INTERVAL - (time.time() - _last_call)
        if wait > 0:
            time.sleep(wait)
        _last_call = time.time()
        response = requests.get(url, params=params, headers=HEADERS)
        if response.status_code not in (429, 503):
            response.raise_for_status()
            return response
        time.sleep(5 * attempt)
    raise MusicBrainzUnavailable(f"{response.status_code} from {url}")


def get_artist_id(artist_name):
    key = f"artist|{artist_name}"
    cached = CACHE.get(key)
    if cached != "MISS":
        return cached

    url = "https://musicbrainz.org/ws/2/artist/"
    params = {"query": f"artist:{artist_name}", "fmt": "json", "limit": 1}
    results = _get(url, params).json().get("artists", [])
    artist_id = results[0]["id"] if results else None
    CACHE.set(key, artist_id)
    return artist_id


def get_release_year(song_title, artist_name):
    key = f"year|{song_title}|{artist_name}"
    cached = CACHE.get(key)
    if cached != "MISS":
        return cached

    artist_id = get_artist_id(artist_name)
    if not artist_id:
        print(f"Artist '{artist_name}' not found.")
        CACHE.set(key, None)
        return None

    url = "https://musicbrainz.org/ws/2/recording/"
    params = {"query": f'"{song_title}" AND arid:{artist_id}', "fmt": "json"}
    recordings = _get(url, params).json().get("recordings", [])

    all_dates = []
    for recording in recordings:
        for release in recording.get("releases", []):
            date = release.get("date")
            if date:
                year = date.split("-")[0]
                if year.isdigit():
                    all_dates.append(int(year))

    result = min(all_dates) if all_dates else None
    CACHE.set(key, result)
    return result
