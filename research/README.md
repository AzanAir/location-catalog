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
