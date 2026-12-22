"""Dependency-free static portfolio integrity checks."""
from html.parser import HTMLParser
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1] / "portfolio"
class Check(HTMLParser):
    ids = set()
    refs = []
    links = []
    headings = 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            assert a["id"] not in self.ids, f"duplicate id {a['id']}"
            self.ids.add(a["id"])
        if tag == "h1":
            self.headings += 1
        if tag == "img":
            assert a.get("alt"), "image missing alt"
            assert a.get("width") and a.get("height"), "image dimensions missing"
        for key in ("src", "href"):
            if key in a:
                v = a[key]
                if v.startswith("#"):
                    self.links.append(v[1:])
                elif not (":" in v or v.startswith("//")):
                    self.refs.append(v)
p = Check()
p.feed((ROOT / "index.html").read_text())
assert p.headings == 1
assert set(p.links) <= p.ids, set(p.links) - p.ids
for ref in p.refs:
    assert (ROOT / ref).is_file(), ref
for project in ("aurel", "vanya", "configforge", "openmail"):
    assert project in p.ids
for photo in ("aurel-film.jpg", "vanya-office.png", "vanya-mobile.png"):
    assert (ROOT / "assets" / photo).is_file()
print("PASS: unique IDs, anchors, local assets, image alt and dimensions, project sections.")
