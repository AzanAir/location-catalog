"""Reproduce the v1.2.0 audit from local public data files."""
import csv
import hashlib
import json
import math
import subprocess
import sys
import unicodedata
import zipfile
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from pathlib import Path
from zoneinfo import ZoneInfo
import shapely

zones_zip, tzdir, geo = map(Path, sys.argv[1:])
assert hashlib.file_digest(zones_zip.open("rb"), "sha256").hexdigest() == "2d160501c844d382233f30b0cd0db2533fe17f93a118a3d38959fe73e3ac20c3"
rows = json.loads(Path("locations.json").read_text())
translations = json.loads(Path("translations.json").read_text())
base = {r["id"]: r for r in json.loads(subprocess.check_output(["git","show","v1.1.0:locations.json"]))}
assert len(rows) == len(base) == len({r["id"] for r in rows}) == 8490
points = shapely.points([[r["longitude"],r["latitude"]] for r in rows])
tree = shapely.STRtree(points)
zones = [[] for _ in rows]
# Parse a single geometry at a time to avoid expanding millions of numbers
# into Python lists. This separator is specific to the pinned release.
with zipfile.ZipFile(zones_zip) as archive:
    features = archive.read("combined.json").rstrip().split(b'{"type":"Feature","properties":{"tzid":"')
for feature in features[1:]:
    name, shape = feature.split(b'"},"geometry":', 1)
    polygon = shapely.from_geojson(shape[:-3] if shape.endswith(b'}]}') else shape[:-2])
    for index in tree.query(polygon, predicate="covers"):
        zones[index].append(name.decode())
del features

@lru_cache(maxsize=120000)
def fold(name):
    name = name.casefold().translate(str.maketrans({"ı":"i","ø":"o","ł":"l","æ":"ae","đ":"d","œ":"oe"}))
    return "".join(c for c in unicodedata.normalize("NFKD", name) if c.isalnum())

# Index both current and old names by country. Never use an unrelated nearest point.
index = defaultdict(list)
for row in rows:
    key = row["id"]
    names = {fold(row["city"].split(" · ")[0]): "local"}
    for translation in translations.get(key, {}).values():
        names.setdefault(fold(translation), "translation")
    names.setdefault(fold(base[key]["city"].split(" · ")[0].split("(")[0]), "legacy")
    for name, kind in names.items():
        if name:
            index[row["countryCode"], name].append((row,kind))
matches = {}
countries = Path("research/geonames-countries.txt").read_text().split()
for file in [geo/"cities500.txt"] + [geo/(code+".txt") for code in countries]:
    with file.open() as stream:
        for line in stream:
            a = line.split("\t")
            if a[6] not in ("P","A") or a[7] in ("PPLQ","PPLH","PPLW"):
                continue
            for alias in {a[1],a[2],*a[3].split(",")}:
                for row, kind in index.get((a[8],fold(alias)), ()):
                    lat, lon = row["latitude"],row["longitude"]
                    if abs(lat-float(a[4])) > 0.6:
                        continue
                    d = 111.195 * math.hypot(lat-float(a[4]), (lon-float(a[5]))*math.cos(math.radians(lat)))
                    key = row["id"]
                    rank = ("local","translation","legacy").index(kind)
                    result = (round(d,3),rank,a[0],a[1],kind)
                    if d <= 65 and (key not in matches or result < matches[key]):
                        matches[key] = result

@lru_cache(None)
def offsets(zone):
    with (tzdir/zone).open("rb") as f:
        rules = ZoneInfo.from_file(f)
    start = datetime(2027,1,1,12,tzinfo=timezone.utc)
    return [int((start+timedelta(days=i)).astimezone(rules).utcoffset().total_seconds()/60) for i in range(365)]

reviews = {r["id"]:r for r in csv.DictReader(open("research/name-review.csv"))}
writer = csv.writer(sys.stdout,lineterminator="\n")
writer.writerow("id country name latitude longitude old_zone zone polygon_zones changed_days_2027 name_evidence km geonames_id feature".split())
for r, hits in zip(rows,zones):
    k = r["id"]
    zone = r["timezone"]
    assert zone in hits, (k,hits)
    old = base[k]["timezone"]
    days = sum(a != b for a,b in zip(offsets(old),offsets(zone)))
    d,_,gid,feature,kind = matches.get(k, ("",None,"","","review"))
    assert gid or k in reviews, k
    writer.writerow([k,r["countryCode"],r["city"],r["latitude"],r["longitude"],old,zone,"|".join(hits),days,kind,d,gid,feature])
