import json
import os

_DIR = os.path.dirname(os.path.abspath(__file__))


class YearCache:
    """JSON file cache so a run can resume without repeating lookups (None = looked up, not found)."""

    def __init__(self, name):
        self.path = os.path.join(_DIR, name)
        self.data = {}
        if os.path.exists(self.path):
            with open(self.path, encoding="utf8") as f:
                self.data = json.load(f)

    def get(self, key):
        return self.data.get(key, "MISS")

    def set(self, key, value):
        self.data[key] = value
        with open(self.path, "w", encoding="utf8") as f:
            json.dump(self.data, f, ensure_ascii=False)
