# Reference point review

[Catalog guide](docs/catalog.md) · [Türkçe özet](docs/catalog.tr.md)

[Name review](#120-name-review) · [Time zones](#120-time-zone-corrections) · [Coordinates](#120-coordinate-corrections)

## 1.3.0 names and Aqshi

We reviewed all 8,490 records and changed 443 primary labels since 1.2.0.
Ban Donkèo, Boro Burgaasa and Khoilik retain their Latin spellings pending
confirmation of the local script. [Name evidence by ID](https://github.com/AzanAir/location-catalog/blob/v1.3.0/research/names-1.3.csv).

The Almaty qualifier for 5RGVA points to [Ақши (Aqshi) in Ile District](https://www.geonames.org/1484885/).
We moved the point from 49.33333, 62.93333 to 43.97549, 76.33596 and
changed Asia/Qostanay to Asia/Almaty. Both observe UTC+5 in 2027.
[Evidence and comparison of the three candidates](https://github.com/AzanAir/location-catalog/blob/v1.3.0/research/README.md#aqshi-and-the-seasonal-check).

## 1.2.0 name review

The catalog preserves all IDs and country codes from 1.1.0.
The coordinate review below changes 129 representative points. Compare names against [GeoNames](https://www.geonames.org/)
and local authorities. Examples include [Bettembourg](https://bettembourg.lu/),
[Carrières-sous-Poissy](https://www.insee.fr/fr/metadonnees/geographie/commune/78123-carrieres-sous-poissy),
[Matriz de Camaragibe](https://www.ibge.gov.br/cidades-e-estados?c=2705101),
[Hann. Münden](https://www.hann.muenden.de/Meine-Stadt/Daten-Zahlen-Fakten/),
[Peterhof](https://www.gov.spb.ru/helper/culture/suburbs/petrodvorets/)
and [Đà Lạt](https://vietnam.travel/vi/place-to-go/south-central-coast-central-highlands/dalat/).

Eleven pairs share a display name. In each pair the two points match the
same GeoNames settlement within 8 km. Keep both IDs and their individual
coordinates. The shared label alone cannot determine whether both catalog
points were originally intended to represent that settlement.

| IDs | Settlement | GeoNames ID |
|---|---|---|
| 2RMPC / QM34Z | Osaka | 1853909 |
| 5C3PT / 8E7RP | Kavala | 735861 |
| 89NFP / LCJPA | Brooklyn | 5110302 |
| 8LUZJ / DBA8W | Cernavodă | 682321 |
| 8RULA / 8SGYJ | Targovishte | 726174 |
| ER62F / TVCG4 | Wil | 2657996 |
| JTDAC / T96DM | Brive-la-Gaillarde | 3029974 |
| LVH7C / SLTK9 | Guwahati | 1271476 |
| MKMCS / NNTRW | Braunschweig | 2945024 |
| RRX7J / YW5E4 | Ulyanovsk | 479123 |
| SCQ3F / X7QJT | Uliastai | 1515007 |

Regenerate search aliases in a checkout with the original release tag.

```sh
git show v1.1.0:locations.json | node scripts/search-aliases.mjs
```

## 1.2.0 time zone corrections

We compared all 8,490 points with [Timezone Boundary Builder 2026f](https://github.com/evansiroky/timezone-boundary-builder/releases/tag/2026f)
and used [IANA 2026f](https://data.iana.org/time-zones/tzdb-2026f/zone1970.tab)
for civil time. The 2027 column counts UTC noon samples with a changed
local offset. An identifier change can leave current clocks unchanged.

| Place | IDs | Old zone | New zone | 2027 days per ID |
|---|---|---|---|---:|
| Allende, Coahuila | 7X5UZ | America/Monterrey | America/Matamoros | 238 |
| Altai, Govi-Altai | AP9XQ | Asia/Hovd | Asia/Ulaanbaatar | 365 |
| Uliastai, Zavkhan | SCQ3F, X7QJT | Asia/Hovd | Asia/Ulaanbaatar | 365 |
| San Cristóbal de las Casas, Villahermosa | 4FES9, H3X82 | America/Merida | America/Mexico_City | 0 |
| San Luis Potosí | GVE6L | America/Monterrey | America/Mexico_City | 0 |
| Victoria de Durango | UAE2Z | America/Mexico_City | America/Monterrey | 0 |
| Lalmikor, Jizzakh | 5CN9D | Asia/Samarkand | Asia/Tashkent | 0 |
| Cẩm Phả | NBSQD | Asia/Ho_Chi_Minh | Asia/Bangkok | 0 |

[Mexican law](https://www.diputados.gob.mx/LeyesBiblio/pdf/LHHEUM.pdf#page=2)
includes Allende in seasonal border rules. The [IANA North America file](https://data.iana.org/time-zones/tzdb-2026f/northamerica)
separates Durango from central Mexico and limits Merida to Yucatán and
Campeche. The [Asia file](https://data.iana.org/time-zones/tzdb-2026f/asia)
assigns northern Vietnam to Bangkok for post-1970 history and documents
Jizzakh's alignment with Tashkent. The [G‘allaorol administration](https://gov.uz/qr/gallaorol/news/view/214405)
uses Lalmikor, formerly Kuropatkino. See the Khoilik notes for the three
provinces that remain on Hovd time.

Twelve points have overlapping polygons. Nine in Xinjiang retain Beijing
time, with [Xinjiang time also in use](https://www.timeanddate.com/time/zone/china/xinjiang).
Three in Abkhazia retain observed UTC+3 in [Gagra](https://time.is/Gagra),
[Gali](https://time.is/Gali) and [Sokhumi](https://time.is/Sukhumi).
No country or territory code was changed.

## 1.2.0 coordinate corrections


These are representative points. The [coordinate log](https://github.com/AzanAir/location-catalog/blob/v1.2.0/research/coordinate-review.csv)
lists the 129 changes with their previous positions and sources. The first
20 corrections are listed below.

| ID | Location and source | Latitude | Longitude |
|---|---|---:|---:|
| 4YE2J | [Өлзийт](https://en.wikipedia.org/wiki/%C3%96lziit%2C_Khentii) | 47.50444 | 110.17278 |
| 5LVNT | [Horsens](https://www.geonames.org/2619771/) | 55.86066 | 9.85034 |
| BWKXK | [Bissingen an der Enz](https://www.geonames.org/2948203/) | 48.95 | 9.1 |
| DF92J | [İncesu](https://www.geonames.org/311358/) | 38.6224 | 35.18261 |
| H86GQ | [Quierschied](https://www.geonames.org/2851337/) | 49.31667 | 7.05 |
| J7U6G | [სიღნაღი](https://www.geonames.org/611902/) | 41.61918 | 45.92227 |
| KRKFA | [Bühl](https://www.geonames.org/2941976/) | 48.69676 | 8.13523 |
| P5G6T | [St. Veit an der Glan](https://www.geonames.org/2766359/) | 46.76806 | 14.36028 |
| PFJTT | [Hohenstein-Oberstetten](https://www.geonames.org/2858899/) | 48.32901 | 9.33151 |
| PTCH3 | [Кызыл-Суу](https://www.geonames.org/1527497/) | 42.34211 | 78.00644 |
| QX8NF | [Зуунмод](https://www.geonames.org/2031517/) | 47.70694 | 106.95278 |
| UY3ER | [Sankt Valentin](https://www.geonames.org/2766365/) | 48.16667 | 14.51667 |
| VM3W4 | [Қызылқайнар](https://www.geonames.org/11118830/) | 42.83633 | 71.52133 |
| W7A4N | [Haag](https://www.geonames.org/2777164/) | 48.11362 | 14.56753 |
| 3CSRP | [Au · Zürich](https://www.geonames.org/2661691/) | 47.24185 | 8.64406 |
| 7JTUW | [Asbach · Bayern](https://www.geonames.org/2955331/) | 48.46976 | 12.99498 |
| LDKRW | [Көксарай · Turkistan](https://www.geonames.org/1522491/) | 42.65137 | 68.15516 |
| R42R9 | [Khoilik](https://www.geonames.org/1515558/) | 49.3 | 89.71667 |
| R9ZLM | [Кара-Суу · Naryn](https://www.geonames.org/1528089/) | 41.12865 | 75.67989 |
| WPX6X | [Кара-Суу · Chüy](https://www.geonames.org/8064012/) | 43.04934 | 73.9182 |

### Khoilik clock review (R42R9)

Keep Asia/Hovd at 49.30000° N, 89.71667° E. The
[IANA zone table](https://data.iana.org/time-zones/tzdb/zone1970.tab)
assigns Bayan-Ölgii to Asia/Hovd. The [2024b revision](https://lists.iana.org/hyperkitty/list/tz%40iana.org/message/OSNAR56SLKYIRPFPITFHKHLETBSTYOOS/)
removed Govi-Altai and Zavkhan from the zone description. It retained
Bayan-Ölgii. [Ölgii clock history](https://www.timeanddate.com/time/zone/%406619146)
shows UTC+7 throughout 2020–2029. Mongolia [repealed the summer-time
rule in 2017](https://legalinfo.mn/mn/detail/10968).

### Settlement references

A second pass updated 50 settlement points. The final [distance review](https://github.com/AzanAir/location-catalog/blob/v1.2.0/research/distance-review.csv)
examined 67 initial name matches more than 10 km away. We chose the town
or district seat for 59 entries. This improves consistency for settlements
whose previous point represented a wider area. The other eight retain
their coordinates. For example, Siskiyou in Oregon was matched to a
California county, and the Hong Kong record describes the entire SAR.
See the [map comparison](MAP-AUDIT.md) for coastal coverage.

## 1.1.0

**Darh Obası, Syria (KVNCX).** [GeoNames](https://www.geonames.org/170993/)
lists Darh Obassi and Dāgh Ūbāsī as names for Al Jabalīyah. The point
36.65784° N, 36.77634° E is consistent with the [local map](https://mapcarta.com/12687664)
and [reports from Afrin](https://www.trthaber.com/haber/gundem/afrinde-teror-orgutunun-egitim-alani-bulundu-360538.html).

**Villefranche, France.** The short name alone does not distinguish the
municipalities. [The local DITIB association](https://www.net1901.org/association/MOSQUEE-DITIB-VILLEFRANCHE%2C1001364168.html)
uses this name in Villefranche-sur-Saône. Select Villefranche-sur-Saône
(BLH9T) or Villefranche-de-Rouergue (6SWT6) by full name. We keep both
records and omit an ambiguous third entry.

## 1.0.0

We reviewed 15 records, moved eight points and retained all AzanAir IDs,
labels and IANA zones. Each location has one point. This review uses the
[GeoNames](https://www.geonames.org/) data credited in NOTICE.

## Six pairs

| IDs | Geographic decision |
|---|---|
| D777A / J7TC3 | Use separate Akkol settlements in [Talas, Zhambyl](https://www.gov.kz/org/zhambyl-talas/press/article/details/175981?lang=kk) and [Ekibastuz, Pavlodar](https://www.gov.kz/org/pavlodar-ekibastuz-akkol). Both moved. |
| 9AEZF / QU2TK | Move [Shenggeldi](https://www.gov.kz/memleket/entities/qonaev-shengeldi?lang=kk) to Almaty Region. Keep Almaty city. |
| 7G83P / SXHWY | Move [Guangxi Pingxiang](https://www.geonames.org/1798655/) to the southern border city. Retain the point near [Jiangxi Pingxiang](https://www.geonames.org/1798654/). |
| AKV3C / U3YA6 | Keep Hamm city. Move the Marl entry to [Marl-Hamm](https://www.geonames.org/11611460/). The [municipal codes](https://recht.nrw.de/system/files/VA/16818-29081-gv2-3anlage.pdf#page=6) distinguish Marl from Haltern am See. |
| HWYEZ / YZTQK | Move the Bern entry to [Rüti bei Büren](https://www.ruetibeibueren.ch/portrait/zahlen/). Keep [Rüti ZH](https://www.rueti.ch/rueti/willkommen.html/10). |
| FA8J3 / ZEGYR | Keep Ekibastuz. Move Maykain to [Mayqayyng](https://www.geonames.org/1521048/). |

## Three additional records

- **QK8QG** retains [Horst, Heinsberg](https://www.geonames.org/2898668/).
- **AXHY6** retains the [Mabula farm](https://mapcarta.com/14307502).
- **K4NCS** moves to the [regional reference for Amur Oblast](https://assets.publishing.service.gov.uk/media/5a80956940f0b62305b8bffb/Russia-Administrative_Divisions.pdf#page=2)
  at 54° N, 128° E. This point represents the region.
  [Local time](https://www.consultant.ru/document/cons_doc_LAW_114656/b2707989c276b5a188e63bc41e7bcbcc18723de8/)
  is UTC+9 in 2027. Applications should use Asia/Yakutsk.
