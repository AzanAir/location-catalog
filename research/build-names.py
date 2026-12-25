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
    point["city"] = " · ".join([local,*rest])
    if local != roman:
        latin[k] = roman
    values = {lang:v for lang,v in values.items() if v != local}
    if values:
        translations[k] = values
    # Keep every former spelling available to search, even after a rename.
    keys = {local,roman,*values.values()}
    old = [aliases.get(k),base,*prior.get(k,{}).values()]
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
manifest["version"] = "1.3.0"
manifest["sha256"]["latin.json"] = ""
for file in manifest["sha256"]:
    manifest["sha256"][file] = hashlib.sha256((root/file).read_bytes()).hexdigest()
(root/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
