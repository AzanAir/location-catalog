# Country lookup audit · catalog 1.2.0

[Catalog guide](docs/catalog.md) · [Türkçe özet](docs/catalog.tr.md)

[Map comparison](#second-map-check) · [Settlement review](#settlement-review)

## 1.4.2 candidate

Natural Earth agrees on 8,301 points and CGAZ on 8,401. Both agree on
8,234. Only [George Town](LOCATION-REVIEW.md#web-review-142-candidate) changed
classification since 1.4.1. Natural Earth returns no polygon there,
while CGAZ reports Australia. All 8,490 exact catalog lookups still
return the catalog country.

## Follow-up after 1.3.1

After moving [Seattle](LOCATION-REVIEW.md) to its land reference,
Natural Earth agrees on 8,302 records and CGAZ on 8,401. Both maps
agree on 8,235 of the 8,490 points. Seattle was the only change to
the list of exceptions in the source file `research/compare.csv`. Previous results below
refer to their respective releases.

## 1.2.0 after the coordinate review

Natural Earth agrees on 8,301 of 8,490 points, with 52 other codes and
137 empty results. CGAZ agrees on 8,400. Among the 129 changed positions,
Natural Earth misses Gerze and CGAZ misses Melaka, Ardeşen and Fındıklı.
Each of these coastal points is covered by the other map. Both maps agree
on the other 125. The release results below refer to the original points.

## Published 1.1.0

We tested Natural Earth 5.1.2 map units (1:10m) at all 8,490 records.
A polygons-only lookup agreed with 8,301 catalog
labels. The resolver checks exact catalog points first. With that policy all
8,490 labels round-trip. This measures consistency, not GPS accuracy.

| Map output | Explanation or screening group | Rows |
|---|---|---:|
| Different code | Crimea (UA/RU) and Jerusalem (PS/IL) | 24 + 1 |
| Different code | Within 1 km of the catalog country's polygon | 23 |
| Different code | Farther away, Yacuiba, Leticia, Remich and Boljanići | 4 |
| No code | Omitted units without ISO_A2_EH (Northern Cyprus, UN buffer zone, Somaliland) | 7 + 1 + 1 |
| No code | Nikolayevka, Crimea | 1 |
| No code | Within 1 km of the catalog country's polygon | 101 |
| No code | Farther away, including islands and coastal cities | 26 |

Distances are approximate point-to-segment distances in a local projection
scaled by cos(latitude). The 1 km split only prioritizes review. Of 189 rows,
118 have a GeoNames cities500 name or alias in the catalog country within
1 km. Neither distance nor name alone establishes the intended point.

The country extracts also locate Boljanići and Harrison Island at the stored
points. Texas City, Coral Gables, Valdez and Tromsø are about 12.8, 6.4, 4.2
and 3.9 km from their named populated-place records. Check the intended
reference point before moving these or Yacuiba (2.4 km). Preserve the source
country when importing a catalog row. For arbitrary GPS points let users
confirm the country, especially in disputed territories or near a coast.
Never assign the nearest country automatically.

Recheck polygon agreement with the [source instructions](https://github.com/AzanAir/location-catalog/blob/v1.0.0/research/README.md)
using `node research/audit.mjs units.geojson`.

## Second map check

We compared the same published points with the [geoBoundaries CGAZ ADM0 composite](https://www.geoboundaries.org/globalDownloads)
(218 features, 10,102,024 vertices). CGAZ uses generalized geometry and
different territorial conventions. More vertices alone cannot establish
the correct country or settlement center.

| Natural Earth | CGAZ agrees with catalog | Other label | No polygon |
|---|---:|---:|---:|
| Agrees (8,301) | 8,237 | 37 | 27 |
| Other code (52) | 50 | 2 | 0 |
| No code (137) | 115 | 2 | 20 |

In the earlier 1.0.0 audit, CGAZ agreed on 8,401 of 8,489 points. It recovered 165 disagreements and
lost 64 matches. Of the 37 new label differences, 10 use separate Gaza
Strip and West Bank labels. Others include territories grouped under a
parent country. We did not remap these labels. With the original map
first and CGAZ only on empty results, 8,415 points would agree, but two
previously empty points would receive conflicting labels. No fallback
or additional asset is shipped. Keep the explicit catalog code.

### Settlement review

We found same-country GeoNames names or aliases within the local search
window for 179 of 189 points. Of those, 129 were within 1 km and 17 more
than 3 km away. We also reviewed 10 names separately, including abbreviated
or variant spellings, Harrison Island (island feature), Ağbənd (abandoned
settlement record) and Jerusalem (territorial label disagreement).
These checks do not establish population-weighted centers.

CGAZ agrees with the stored codes for Tromsø and Yacuiba. Neither global
map covered the stored points for Texas City, Coral Gables, Valdez and
Ocean City (Maryland). All four are inside their respective 2025 US Census
[TIGER/Line place polygons](https://www2.census.gov/geo/tiger/TIGER2025/PLACE/).
Those boundaries include water, as the [Gazetteer](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2025.html)
shows. We retained the coordinates pending evidence for a better reference point.
