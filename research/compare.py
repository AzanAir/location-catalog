"""Offline cross-check. Run audit.mjs first and supply its JSON as argument two."""
import csv
import hashlib
import json
from collections import Counter
from pathlib import Path
import sys

import pycountry
import shapely

source, previous = map(Path, sys.argv[1:])
with source.open("rb") as stream:
    if hashlib.file_digest(stream, "sha256").hexdigest() != "5e97632703209f192d87724c3c02c3ed70eccec32ebddb605af9647002b65d67":
        raise ValueError("Unexpected CGAZ snapshot. Review feature schema and line layout.")
catalog = json.loads((Path(__file__).resolve().parents[1] / "locations.json").read_text())
conflicts = json.loads(previous.read_text())
baseline = {(r["city"], r["countryCode"]): r["onMap"] for r in conflicts}
points = shapely.points([[p["longitude"], p["latitude"]] for p in catalog])
tree = shapely.STRtree(points)
matches = [set() for _ in catalog]
features = 0
with source.open() as stream:
    for line in stream:
        if not line.startswith('{ "type": "Feature"'):
            continue
        features += 1
        props = json.loads(line.split('"properties": ',1)[1].split(', "geometry":',1)[0])
        code = props["shapeGroup"]
        country = pycountry.countries.get(alpha_3=code)
        # Keep numeric disputed-area labels separate from ISO codes.
        label = country.alpha_2 if country else {"XKX":"XK","KOS":"XK"}.get(code, code)
        geometry = shapely.from_geojson(line.rstrip(", \n"))
        for index in tree.query(geometry, predicate="contains"):
            matches[index].add(label)
assert features == 218
counts = Counter()
writer = csv.writer(sys.stdout, lineterminator="\n")
writer.writerow(["id","catalog","natural_earth","cgaz"])
for row, labels in zip(catalog, matches):
    code = row["countryCode"]
    old = baseline.get((row["city"], code), code)
    status = "match" if labels == {code} else "other" if labels else "empty"
    counts[("match" if old == code else "other" if old else "empty",status)] += 1
    if old != code or status != "match":
        writer.writerow([row["id"],code,old,"/".join(sorted(labels))])
print(counts, file=sys.stderr)
