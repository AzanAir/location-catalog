# @azanair/location-catalog

[English](README.md) · **Türkçe**

[![npm](https://img.shields.io/npm/v/@azanair/location-catalog)](https://www.npmjs.com/package/@azanair/location-catalog)
[![Testler](https://github.com/AzanAir/location-catalog/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/AzanAir/location-catalog/actions/workflows/test.yml)
[![Kod lisansı](https://img.shields.io/badge/Kod-MIT-176b61)](LICENSE)

8.490 şehir ve ilçe kaydında koordinat, ülke kodu ve saat dilimi bulun. Veriler cihazınızda kalır. Katalog 306 IANA saat dilimini ve 204 ülke veya bölge kodunu kapsar.

[Haritayı aç](https://azanair.github.io/prayer-times/map.html?lang=tr) · [JSON dosyasını aç](locations.json) · [Sürüm ve dosya özetleri](manifest.json)

## Kurulum

```sh
npm install @azanair/location-catalog@1.3.0
```

ESM paketi TypeScript türlerini içerir. JSON içe aktarma özniteliklerini destekleyen Node.js 22.12 veya üzerini kullanın.

**1.3.0** ile yerel adı ve Latin harfli yazımı ayrı ayrı alabilirsiniz. 8.490 kaydın kimliği ve ülke kodu korundu. Almatı bölgesindeki Ақши (Aqshi) köyünün koordinatlarını ve saat dilimini düzelttik. [Adları gösterme ve arama](docs/catalog.tr.md#yerelleştirilmiş-adlar).

8.490 kaydın [değişikliklerini ve kaynaklarını](https://azanair.github.io/prayer-times/catalog.html?lang=tr) inceleyebilirsiniz. Yerel ad ve Latin yazımı için `locationNames(row)`, seçilen dilde gösterim için `displayCity(row, locale)` kullanın. `localizedCity` önceki davranışını korur.

## İstanbul’un saat dilimini ve ülke kodunu bulma

```js
import {
  locations,
  createCountryLookup,
} from "@azanair/location-catalog";

const city = locations.find(
  row => row.id === "BJU89"
);
console.log(city.timezone);
// Europe/Istanbul

const countryAt = createCountryLookup(
  locations
);
console.log(countryAt(
  city.latitude,
  city.longitude
));
// TR
```

**Aynı adı taşıyan yerler olabilir.** Kayıtları `id` ile eşleştirin. `city` alanını ekranda gösterin. Saat farkı tarihe göre değişebildiği için yerel saati hesaplarken `timezone` kullanın.

## 1.3.0 sürümünden örnek kayıt

```json
{
  "id": "BJU89",
  "city": "İstanbul · Türkiye",
  "latitude": 41.007107,
  "longitude": 28.972182,
  "timezone": "Europe/Istanbul",
  "countryCode": "TR"
}
```

## Kapsam ve sınırlar

- Her kaydın ayrı bir temsili noktası vardır. Bu nokta şehir merkezinden veya resmî hesaplama noktasından farklı olabilir.
- `countryAt` önce tam koordinat eşleşmesine bakar. Sınır verisi sağlamazsanız eşleşmeyen noktalar için `null` döner. En yakın şehri seçmez.
- Namaz vakitlerini hesaplamak için koordinatları ve saat dilimini tarih ve yöntemle birlikte [Prayer Times](https://github.com/AzanAir/prayer-times) kütüphanesine verin.

## Ayrıntılar

- [Veri alanları, GeoJSON sınırları ve çevrimdışı kullanım](docs/catalog.tr.md)
- [Konum incelemesi](LOCATION-REVIEW.md) ve [harita karşılaştırması](MAP-AUDIT.md) (İngilizce)
- [Hesaplayıcıda dene](https://azanair.github.io/prayer-times/calculator.html?lang=tr) — **Yerel katalog aç** seçeneğiyle JSON dosyasını yükleyin. Dosya tarayıcınızda kalır.

Kod ve tür tanımları [MIT](LICENSE) lisanslıdır. Veriyi dağıtırken GeoNames (CC BY 4.0) ve ek bölgesel kaynak için [NOTICE](NOTICE) dosyasındaki atıfları koruyun.

## Projeye katkı

[Sürümler](https://github.com/AzanAir/location-catalog/releases) · [Değişiklikler](CHANGELOG.md) · [Katkı rehberi](CONTRIBUTING.md) · [Güvenlik](SECURITY.md)
