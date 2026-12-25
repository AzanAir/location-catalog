# Harita karşılaştırmasını tekrarlama

[Katalog](../README.tr.md) · [English](README.md) · [Sonuçlar](../MAP-AUDIT.md)

[Karşılaştırma dosyası](compare.csv) iki haritadan en az birinin katalogdan farklı sonuç verdiği kayıtları içerir. Boş hücre sonuç alınamadığını gösterir. CGAZ 118 Gazze Şeridi’ni, 129 Batı Şeria’yı gösterir. Yalnızca çokgenin içindeki noktalar sayılır.

## Hazırlık

[Doğal sınır verisini (Natural Earth 5.1.2)](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_map_units.geojson) `units.geojson`, [geoBoundaries CGAZ ADM0 dosyasını](https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/CGAZ/geoBoundariesCGAZ_ADM0.geojson) `cgaz.geojson` olarak kaydedin. Kaynak değişebildiği için betik CGAZ dosyasının SHA-256 özetini kontrol eder.

Node.js 24, Python 3.11 veya üzeri, Shapely 2.2.0 ve pycountry 26.2.16 kullanın. Depo kökünden çalıştırın. Karşılaştırma sırasında dosya indirilmez.

```sh
node research/audit.mjs units.geojson conflicts.json
python3 research/compare.py cgaz.geojson conflicts.json > local.csv
diff research/compare.csv local.csv
```

Çıktıda yalnızca etiket sonuçları bulunur. CGAZ geometrisi pakete dahil değildir. Kaynak [Runfola ve diğerleri, geoBoundaries (2020)](https://doi.org/10.1371/journal.pone.0231866).
