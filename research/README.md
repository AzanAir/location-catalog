# Reproduce the map comparison

[Catalog](../README.md) · [Türkçe](README.tr.md) · [Results](../MAP-AUDIT.md)

[Comparison CSV](compare.csv) lists every row where either map differs from
the catalog. Empty cells mean no result. CGAZ labels 118 and 129 represent
Gaza Strip and West Bank. This comparison uses strict polygon interiors.

Use [Natural Earth 5.1.2 map units](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_map_units.geojson) saved as units.geojson and the
[geoBoundaries CGAZ ADM0 file](https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/CGAZ/geoBoundariesCGAZ_ADM0.geojson).
The script checks its SHA-256 because upstream main can change.
Run from the catalog root with Node 24, Python 3.11+, Shapely 2.2.0 and
pycountry 26.2.16. No downloads occur during the comparison.

```sh
node research/audit.mjs units.geojson conflicts.json
python3 research/compare.py cgaz.geojson conflicts.json > local.csv
diff research/compare.csv local.csv
```

Source credit: Runfola et al. (2020), [geoBoundaries](https://doi.org/10.1371/journal.pone.0231866).
The comparison contains label results only. The CGAZ geometry is not bundled.

## Name review against GeoNames cities500

[name-review.csv](name-review.csv) lists 527 IDs without a local or English
name match in the second geographic scan. The scan compared primary,
ASCII and alternate names within roughly 20 km, restricted to the same
country code, ignoring accents, case and punctuation. It matched 7,963 IDs.
A matching alias can be historical, and small places may be missing.
This is a screening result, not a count of confirmed errors.

The follow-up keeps the original 527 IDs fixed. It compares names with
full country extracts where available, including districts, islands and
other features. Local sources help resolve renamed places. The comparison
feature and its distance are evidence only. A nearby feature can represent
a different place. The map code provides an independent boundary check.

`original_label` comes from v1.1.0 and `previous_label` precedes this
follow-up. Compare them with `current_label` and `translation_changes`.
Including the later Lalmikor correction, 68 base names and another 26 translation-only
records changed, leaving 433 unchanged.

## Follow-up on 35 uncertain references

Filter the table on nonempty `follow_up` for the individual decisions.
The additional comparison uses GeoNames feature types, aliases and local
administrative codes, along with the sources in `follow_up_source`.
The original candidate columns still describe the first comparison.
A shared regional code supports a regional name but does not prove a
municipal boundary or an official calculation point.

| follow_up | Count | Interpretation |
|---|---:|---|
| resolved | 8 | The locality or district is supported by point and name evidence. |
| regional | 7 | The label is supported at regional level. Do not assume a city center. |
| offset | 14 | The named place is identifiable but the point appears displaced. |
| identity | 6 | More than one place or feature could fit the source. |

The 35-row pass adjusted 11 base labels and added 34 localized
names across 10 records, with three records in both groups.

## Coordinate review

[Coordinate decisions](coordinate-review.csv) records the source, original
point and selected point for 129 cases, including 59 from the [distance review](distance-review.csv).
All 67 initial matches over 10 km are recorded there, including the eight
retained points. The initial distance is to a name match, not a measured error.
The latitude, longitude, distance and follow_up columns in name-review.csv
refer to the original screening points, before the coordinate corrections.
The needs_review flag covers location identity only.

Regenerate conflicts.json with audit.mjs before running compare.py. The
scripts use catalog IDs because different points can share the same label.

The candidate data is adapted from [GeoNames](https://www.geonames.org/)
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Full catalog audit

[Point-by-point results](point-audit.csv) compare catalog 1.2.0 against
the v1.1.0 tag. The join key is the public ID. All 8,490 points fall inside
the selected zone. Twelve are also covered by another polygon. See the
[decisions](../LOCATION-REVIEW.md#120-time-zone-corrections).
The offset column counts differences at noon UTC on each date in 2027.

The name check looks for the nearest same-country populated or administrative
feature within approximately 65 km matching a normalized local, translated
or legacy name. It includes aliases and uses approximate local distances.
There are 8,361 local, 85 translated and 21 historical matches. The 23
remaining records have a separate decision in name-review.csv. A name match
does not establish the precise place. Eight retained points still have name matches over 10 km away. See the
individual decisions in distance-review.csv. The 99
available country extracts supplement cities500. GeoNames data changes
over time and reruns with new downloads may differ.

With Python 3.11+, Shapely 2.2, a checkout containing the v1.1.0 tag and
[GeoNames extracts](https://download.geonames.org/export/dump/) in geo/,
use the unmodified [boundary archive](https://github.com/evansiroky/timezone-boundary-builder/releases/download/2026f/timezones.geojson.zip)
and a directory containing the extracted [IANA source](https://data.iana.org/time-zones/releases/tzdata2026f.tar.gz).

```sh
zic -d "$PWD/zones" tzdata/{africa,antarctica,asia,australasia,europe,northamerica,southamerica,etcetera,backward}
python3 research/check-points.py timezones.geojson.zip zones geo > check.csv
diff research/point-audit.csv check.csv
```

Run from the catalog root and compare against research/point-audit.csv.
The zone cross-check uses Timezone Boundary Builder 2026f based on
[OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
under ODbL 1.0. No boundary geometry is included.
