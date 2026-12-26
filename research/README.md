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

## 1.3.0 name review

[names-1.3.csv](names-1.3.csv) is the reviewed input for all 8,490 IDs. It
keeps the first name component from 1.2.0 in `base`. The ID column is
`location_id`, since `id` is the language code for Indonesian.

- `local` and `latin` are the chosen display forms. `base` status retains the
  previous spelling. `local` status changes it. `latin-only` means that
  only a Latin spelling could be supported for the specific point. These 3
  rows use that spelling for both fields. The flags describe decisions,
  not government certification.
- Numeric IDs link to https://www.geonames.org/ followed by the number.
  Q identifiers link to https://www.wikidata.org/wiki/ followed by the Q ID.
  `reference` holds additional place evidence. Some sources identify the
  locality or parent area without supplying the chosen spelling verbatim.
- The initial match uses the 1.2.0 point audit. For administrative features
  we also compared populated places with matching names nearby. We checked
  alternate names in GeoNames alternateNamesV2 and Wikidata labels via
  English Wikipedia sitelinks. We excluded historic, short, colloquial and
  dated alternate-name rows from the new automated language matches.
  We screened for mismatched administrative levels, old names, script
  mismatches and homonyms. These sources can share upstream data.
- `matched` lists language codes for identical GeoNames and Wikidata
  labels. `reviewed` identifies individual additions. Other nonempty
  language cells carry over from 1.2.0. Empty cells mean no separate name
  was selected. A language cell equal to the local spelling is omitted
  from translations.json. The 12 language columns are checked separately.
- Latin forms use established spellings or romanizations. Conventions vary
  by language and source. An English exonym can differ from both forms.
  Previous city labels and search-only aliases are never used as automatic
  translations. The older point audit and its reproduction instructions
  apply to the v1.2.0 checkout.

Run `python3 research/build-names.py` from a checkout with the v1.2.0 tag
and Python 3.11+. It rebuilds the public name files and SHA-256 values
without network access. The reviewed CSV supplies names. The generator also applies the Seattle, Morobe, Singapore and Eibensbach
point corrections and historical terms in legacy-search.json. The latter are for
search only. Use the tagged checkout to reproduce an older version. Repeating the original source queries can return different labels.
Run `npm run check` after regenerating the files.

[Local-script follow-up](follow-up-19.csv) records the 19 initially unresolved
points. Six spellings were resolved initially and three more on the second pass.
The third pass updated two more and the fourth established the spelling of
Kyzyk. The fifth matched three historical names in Mongolia to their
modern forms. The sixth identified Aqshi in Kazakhstan. For the remaining three, a blank
`confirmed_local` indicates that the Latin form remains in use. Comparison
links include rejected homonyms. The assessment explains each decision.

The second review covers only the 13 rows without a local spelling after
the first pass. The original assessment records the first decision.
For Mongolia, `district_check` gives the polygon containing the catalog
longitude and latitude in [geoBoundaries MNG ADM2](https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/MNG/ADM2/geoBoundaries-MNG-ADM2.geojson).
District membership narrows the search but cannot identify a settlement
by itself. For Laos, the two linked queries and the [2015 village layer](https://gis.cde.unibe.ch/gis/rest/services/Hosted/laos_2015_village_point/FeatureServer/0/query?geometry=101.60,20.28,101.70,20.37&geometryType=esriGeometryEnvelope&inSR=4326&outSR=4326&outFields=*&f=json)
cover the same bounding box. Nearby geographic features and historic
aliases are recorded only as evidence unless the place can be identified.

The third review used [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
data via [Geofabrik](https://download.geofabrik.de/asia.html) dated 2026-12-24.
We screened named nodes and the first vertex of named ways within about
4 km in India and Laos and 32 km in Kazakhstan and Mongolia. This screen
can miss features. Links in the table include nearby features we ruled out.

For India we matched the [LGD village register](https://ramseraph.github.io/opendata/lgd/data/villages.ca1bdce689c60c25.parquet)
of 2026-12-08 to [Bhuvan boundaries via DataMeet and Indian Open Maps](https://github.com/ramSeraph/indian_admin_boundaries/releases/download/villages/Bhuvan_JK_Villages.geojsonl.7z)
using the 2001 census code after removing leading zeros. The two catalog
points are close to but outside the corresponding older polygons. We retained
the coordinates and used the register and local sources for the names.
Soungli is the Latin spelling in the register’s local name field. Khanpur has
an empty local field, so its Hindi spelling comes from the linked local press.
The Latin column shows the current spelling. The original form remains in
the base column of names-1.3.csv and in search.

The fourth review compared historical map sheets with local inventories.
For RRT73 the [Russian gazetteer]( https://nkgf.kz/wp-content/uploads/2021/12/%D0%9C%D0%B0%D0%BD%D0%B3%D1%8B%D1%81%D1%82%D0%B0%D1%83%D1%81%D0%BA%D0%B0%D1%8F-%D0%BE%D0%B1%D0%BB.2021.pdf#page=54 )
and its Kazakh counterpart agree on the spelling for the coastal area
and the winter camp in Karakiya. This supports the spelling of the name
already in the catalog. The exact site and its current status remain uncertain.
For 7R49T we checked village boundaries in [2005](https://gis.cde.unibe.ch/gis/rest/services/Hosted/laos_2005_village_boundary/FeatureServer/0/query?geometry=101.65653,20.32463&geometryType=esriGeometryPoint&returnGeometry=false&inSR=4326&outSR=4326&outFields=*&f=json),
[2011](https://gis.cde.unibe.ch/gis/rest/services/Hosted/laos_2011_village_boundary/FeatureServer/0/query?geometry=101.65653,20.32463&geometryType=esriGeometryPoint&returnGeometry=false&inSR=4326&outSR=4326&outFields=*&f=json) and 2015. The table links the last query.

The fifth review matched the historic guard posts and relay stations to
[The New Research of Tuva, 2026 issue 1](https://nit.tuva.asia/nit/ru/article/download/1646/1808/3201#page=14),
entries 23, 27 and 65. The study links names across periods. It does
not establish that a modern settlement lies at the historic point.
Oygor (5NBYB and BXTUY) and Bilüü (WNTUP and D5D5B) each return two
distinct IDs. Searching for Tarhatay or Beleu retrieves the previous
record. No points were merged or moved. Entry 60 supplies historical
forms for Boro Burgaasa but no modern equivalent.

### Aqshi and the seasonal check

For 5RGVA the original region qualifier in [name-review.csv](name-review.csv)
is Almaty. The assessments through pass five in [follow-up-19.csv](follow-up-19.csv)
refer to the former [Kostanay point](https://www.geonames.org/1526678/).
The current point follows [GeoNames 1484885](https://www.geonames.org/1484885/)
in Ile District. Compare the [Kazakh map label](https://yandex.kz/maps/geo/aqshi_auyly/1508555485/),
[Russian district notice](https://www.gov.kz/org/ile-kurti/press/news/details/1310742)
and [English name](https://mapcarta.com/15315448). The village uses
Asia/Almaty. Both zones currently observe [UTC+5](https://www.gov.kz/org/mfa-jakarta/press/news/details/715495?lang=en).

We compared daily sunrise and sunset midpoints with local MWL calculations.
In June and December 2027 the mean signed differences rounded to zero
minutes at the Ile point, versus about −54 minutes at the former point and
+5 minutes at the [other Almaty namesake](https://www.geonames.org/1539160/).
The seasonal change in day length also fits the Ile point. This check
distinguishes the villages without determining an exact village center.

The same check supported 7R49T and D5D5B. For JBCXM, R42R9, 4N4AW,
5NBYB, BXTUY and WNTUP the reference clock ran about an hour ahead in
both months. We retained Asia/Hovd for all seven Mongolian points per
[IANA zone1970.tab](https://data.iana.org/time-zones/tzdb/zone1970.tab).
Solar times cannot establish local spellings or distinguish nearby sites
with nearly identical solar times.

### Additional checks on the three Latin-only entries

- **7R49T, Beng, Laos.** The University of Bern's [village points](https://gis.cde.unibe.ch/gis/rest/services/Hosted/villagepoints/FeatureServer/0/query?where=usid%3D405&outSR=4326&outFields=*&f=json)
  and [village offices](https://gis.cde.unibe.ch/gis/rest/services/Hosted/village_office/FeatureServer/0/query?where=dcode%3D405&outSR=4326&outFields=*&f=json)
  returned 57 and 59 district records respectively. Both place ໂພແກ້ວ
  about 1 km south and ປາງເດື່ອ about 1.3 km northeast. The layers
  share coordinates. Neither connects either name to Ban Donkèo, Ban
  Donkon or Ban Don Koun.
- **JBCXM, Ulaankhus, Mongolia.** The [energy regulator's service areas](https://consumer.energy.mn/service-areas)
  include Борбургас as a fifth bag in Bayan-Ölgii. The [Altai district
  profile](https://altai.bo.gov.mn/zdtg-taniltsuulga/) places that bag
  in Altai. The historical relay station and the nearby plain remain
  separate evidence. A district subdivision list cannot rule out a
  smaller settlement with the same name.
- **R42R9, Bugat, Mongolia.** A [local history of Tsagaannuur](https://tsagaannuur.blogspot.com/)
  associates Хойлогийн өргөн ширэг with military activity in 1921.
  [Tsagaannuur village](https://www.geonames.org/1515136/) lies about
  23 km north of [the catalog point](https://www.geonames.org/1515558/).
  The [stream with the same Latin name](https://www.geonames.org/1515557/)
  is a separate feature. No direct link to the village spelling was found.
