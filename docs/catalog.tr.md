# Konum kataloğu kullanım kılavuzu

[Başlangıç](../README.tr.md) · [English](catalog.md) · [Konumları incele](https://azanair.github.io/prayer-times/map.html?lang=tr)

## Kayıt alanları

Her satırda altı alan bulunur.

| Alan | Nasıl kullanılır? |
| --- | --- |
| `id` | Aynı kaydı sonraki sürümlerde de bulmak için kullanın. |
| `city` | Yer adını kullanıcıya gösterin. Aynı adı taşıyan farklı kayıtlar olabilir. |
| `latitude` | Ondalık derece cinsinden enlem. Kuzey pozitiftir. |
| `longitude` | Ondalık derece cinsinden boylam. Doğu pozitiftir. |
| `timezone` | Yerel saati tarihe göre hesaplamak için IANA saat dilimi. |
| `countryCode` | İki harfli ülke veya bölge kodu. |

Beş karakterli kimlikler rastgele atanır. A–Z harfleri (I ve O hariç) ve 2–9 rakamları kullanılır. Her kimlikte en az bir harf vardır. Kimlikten ülke ya da kaynak çıkarılamaz. Katalog sabit UTC farkı veya namaz takvimi içermez.

204 kod arasında ISO 3166-1 alpha-2 kodları ve Kosova için kullanıcı tanımlı XK bulunur. Kıbrıs CY, Svalbard SJ, Curaçao CW kodunu kullanır. Kod, katalog grubunu belirtir. Vatandaşlık bilgisi vermez. Saat dilimleri ülke sınırlarını aşabilir. Kodu şehir adından veya saat diliminden türetmeyin.

## Koordinattan ülke bulma

[Başlangıç örneğindeki](../README.tr.md) `createCountryLookup(locations)` önce tam eşleşmeye bakar. Diğer noktalar için ikinci argüman olarak yerel GeoJSON sınırlarını verebilirsiniz. Paket sınır verisi içermez.

- `FeatureCollection` içinde `Polygon` veya `MultiPolygon` kullanın. `properties.countryCode` büyük harfle yazılmalıdır.
- GeoJSON sırası **boylam, enlem**. İşlevi çağırırken **enlem, boylam** verin.
- Halkaları kapatın ve 180° meridyenini aşan şekilleri bölün.
- Sınır çizgisindeki noktalar, çelişkili eşleşmeler, atanmamış alanlar ve belirsiz katalog kayıtları için sonuç `null` olabilir. Ağ isteği veya en yakın şehre geçiş yapılmaz.

Harita çözünürlüğü ve kıyı çizgileri sonuçları etkiler. Sınır yakınında ülkeyi kullanıcıya doğrulatın. [Harita incelemesi](../MAP-AUDIT.md) iki veri kaynağının farklarını gösterir.

## Dosyadan yerel saati gösterme

[locations.json](../locations.json) dosyasının yanına `example.mjs` kaydedin. Node.js 24 ile `node example.mjs` çalıştırın.

```js
import locations from "./locations.json"
  with { type: "json" };

const city = locations.find(p => p.id === "BJU89");
const format = new Intl.DateTimeFormat("tr-TR", {
  timeZone: city.timezone,
  dateStyle: "medium",
  timeStyle: "short"
});
console.log(city.city, format.format(new Date()));
```

## Konumların sınırları

28 şehirde noktaları kış takvimlerinden tahmin ettik. İlgili GeoNames yerleşimleriyle aralarındaki uzaklık 4 km’yi geçmedi. Bunlar yaklaşık konumlardır. Daha önce aynı koordinatları kullanan altı kayıt çiftinin artık ayrı noktaları var.

| Kayıt | Bilinen sınırlama |
| --- | --- |
| QK8QG · Horst | 32 günlük örnekte Heinsberg en yakın sonucu verdi. Hückelhoven’daki adaşı da bir dakika içinde kaldı. |
| AXHY6 · Mabula | Kayıt çiftliği gösterir. Yakındaki tesis de bir dakika içinde kaldı. |
| K4NCS · Amur | Bölgesel nokta 54° K, 128° D. Asia/Yakutsk 2027’de UTC+9 kullanır. Arşiv UTC+8 kullanıyordu. |
| U3YA6 · Marl-Hamm | Ad Marl’ı işaret eder. Haltern’deki Hamm vakitlere daha yakın sonuç verir. |
| SXHWY · Pingxiang | Nokta Jiangxi’deki şehri gösterir. Arşivle fark iki dakikaya ulaşır. |

[Konum incelemesi](../LOCATION-REVIEW.md) kayıt seçimlerini açıklar.

## Doğrulama ve yerel paket

Aynı veriyi kullanmak için [manifest.json](../manifest.json) içindeki sürümü ve dosya özetlerini sabitleyin. Depo kökünde `node verify.mjs` ile dosya özetlerini, kimlikleri, koordinat aralıklarını, saat dilimlerini ve yinelenen kayıtları kontrol edin.

```sh
npm ci --ignore-scripts
npm run check
npm pack
```

Arşivi başka bir projede `npm install /path/to/azanair-location-catalog-1.1.0.tgz` ile kurabilirsiniz. Paketi npm’e yayımlamanız gerekmez.
