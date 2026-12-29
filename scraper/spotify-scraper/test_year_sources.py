import time
import requests
import music_brainz_services as mb
import discogs_services as dg
import os


class Resp:
    def __init__(self, status, body=None):
        self.status_code, self._body = status, body or {}

    def json(self):
        return self._body

    def raise_for_status(self):
        assert self.status_code < 400


time.sleep = lambda s: None  # keep the test fast

# MusicBrainz: persistent 503 -> MusicBrainzUnavailable after 3 tries
calls = []
requests.get = lambda *a, **k: calls.append(1) or Resp(503)
try:
    mb._get("u", {})
    raise AssertionError("expected MusicBrainzUnavailable")
except mb.MusicBrainzUnavailable:
    assert len(calls) == 3

# Discogs: takes the oldest valid year, ignores years < 1900
os.environ["DISCOGS_TOKEN"] = "x"
dg.CACHE.data = {}
dg.CACHE.set = lambda k, v: dg.CACHE.data.__setitem__(k, v)
requests.get = lambda *a, **k: Resp(200, {"results": [{"year": "1999"}, {"year": "1975"}, {"year": "0"}, {}]})
assert dg.get_discogs_year("S", "A") == 1975
print("ok")
