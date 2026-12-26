"""Generate 1.3 name assets from reviewed rows and the 1.2 public catalog."""
import csv
import hashlib
import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1]
def release(file):
    return json.loads(subprocess.check_output(["git", "show", "v1.2.0:" + file], cwd=root))

def obj(data):
    return json.dumps(data, ensure_ascii=False)

def write_table(name, data):
    lines = ["  " + obj(k) + ": " + obj(v) for k,v in sorted(data.items())]
    (root/name).write_text("{\n" + ",\n".join(lines) + "\n}\n")

locations = release("locations.json")
prior = release("translations.json")
aliases = release("search-aliases.json")
historical = json.loads((root/"research/legacy-search.json").read_text())
assert historical.keys() <= {row["id"] for row in locations}
languages = "tr en ar id ur bn fr de ms fa ru es".split()
with (root/"research/names-1.3.csv").open() as stream:
    rows = list(csv.DictReader(stream))
assert len(rows) == len(locations) == 8490
latin, translations = {}, {}
for row, point in zip(rows, locations, strict=True):
    k = point["id"]
    base, *rest = point["city"].split(" · ")
    assert (row["location_id"], row["country"], row["base"]) == (k, point["countryCode"], base)
    local, roman = row["local"], row["latin"]
    assert local and roman and (row["geonames"] or row["reference"] or row["wikidata"]), k
    matched = row["matched"].split()
    if matched:
        assert row["geonames"] and row["wikidata"], k
    values = {lang:row[lang] for lang in languages if row[lang]}
    for lang,value in values.items():
        assert lang in matched or lang in row["reviewed"].split() or prior.get(k,{}).get(lang)==value, k
    # The v1.2 point matched a namesake outside Almaty Region.
    if k == "5RGVA":
        assert row["geonames"] == "1484885" and row["country"] == "KZ"
        point.update(latitude=43.97549, longitude=76.33596, timezone="Asia/Almaty")
    # The earlier Seattle point falls inside a Census water polygon.
    if k == "3Y23L":
        assert row["geonames"] == "5809844" and row["country"] == "US"
        point.update(latitude=47.60621, longitude=-122.33207)
    # Reviewed settlement points and district centre, see LOCATION-REVIEW.md.
    if k == "NU4FZ":
        assert (point["latitude"], point["longitude"]) == (-7.75887, 147.59304)
        point.update(latitude=-7.75854, longitude=147.59593)
    if k == "QWGZH":
        assert (point["latitude"], point["longitude"]) == (1.366923, 103.801292)
        point.update(latitude=1.28967, longitude=103.85007)
    if k == "QXCX7":
        assert (point["latitude"], point["longitude"]) == (49.066497, 9.002111)
        point.update(latitude=49.04839, longitude=8.9975)
    if k == "NJCPV":
        assert (row["geonames"], point["timezone"]) == ("3153823", "Europe/Oslo")
        point.update(latitude=68.79833, longitude=16.54165)
    if k == "ERCVS":
        assert (row["geonames"], point["timezone"]) == ("640893", "Europe/Helsinki")
        point.update(latitude=66.10856, longitude=28.17186)
    point["city"] = " · ".join([local,*rest])
    if local != roman:
        latin[k] = roman
    values = {lang:v for lang,v in values.items() if v != local}
    if values:
        translations[k] = values
    # Keep every former spelling available to search, even after a rename.
    keys = {local,roman,*values.values()}
    old = [aliases.get(k),base,*prior.get(k,{}).values(),historical.get(k)]
    terms = list(dict.fromkeys(v for v in old if v and v not in keys))
    if terms:
        aliases[k] = " ".join(terms)
    else:
        aliases.pop(k,None)

(root/"locations.json").write_text("[\n" + ",\n".join("  "+obj(r) for r in locations) + "\n]\n")
write_table("translations.json",translations)
write_table("latin.json",latin)
(root/"search-aliases.json").write_text(json.dumps(aliases,ensure_ascii=False,indent=2)+"\n")
manifest = release("manifest.json")
manifest["version"] = json.loads((root/"package.json").read_text())["version"]
manifest["sha256"]["latin.json"] = ""
for file in manifest["sha256"]:
    manifest["sha256"][file] = hashlib.sha256((root/file).read_bytes()).hexdigest()
(root/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
