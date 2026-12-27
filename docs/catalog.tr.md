# Konum kataloğu kullanım kılavuzu

[Başlangıç](../README.tr.md) · [English](catalog.md) · [Konumları incele](https://docs.azanair.com/map?lang=tr)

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

## Yerelleştirilmiş adlar

Aşağıdaki iki örnek için [1.4.1 sürümünü kurun](../README.tr.md#kurulum). Kayıtların altı alanı değişmedi. Adlar artık Unicode karakterleriyle ve büyük, küçük harflerle saklanır. İlk bölüm yerel adı veya yerleşik Latin harfli yazımı içerir. Bölge adlarının yerel yazımı korunur. Ülke etiketleri varsayılan olarak İngilizcedir. Sürümler arasında kimlikle eşleştirin.

```js
import { locations, localizedCity } from "@azanair/location-catalog";

const place = locations.find(row => row.id === "CANEP");
localizedCity(place, "tr-TR"); // Kaynaşlı · Düzce · Türkiye
localizedCity(place, "de");    // Kaynaşlı · Düzce · Türkei
```

Desteklenen dil kodları tr, en, ar, id, ur, bn, fr, de, ms, fa, ru ve es ile bunların bölgesel biçimleridir. İşlev [çevirileri](../translations.json) kimliğe göre seçer. Çeviri yoksa katalogdaki yazımı kullanır. Ülke adları Intl.DisplayNames ile alınır ve ICU sürümüne göre değişebilir. Diğer geçerli dil kodlarında kayıtlı etiket aynen döner.

### Yerel ad ve Latin harfli yazım

`locationNames` yalnızca yer adını döndürür. `displayCity` varsa dile özgü adı, ardından kullanıcının alfabesiyle uyumlu yerel adı, son olarak Latin yazımını seçer. Bölge ve ülke bilgilerini ekler. `localizedCity` önceki sürümdeki gibi çeviri olmadığında katalogdaki yazımı korur. Desteklenmeyen dillerde her iki işlev de `city` değerini döndürür.

```js
import { locations, locationNames, displayCity } from "@azanair/location-catalog";

const place = locations.find(row => row.id === "629V5");
const names = locationNames(place);
console.log(names.local, names.latin); // Москва Moskva
console.log(names.translations.tr);   // Moskova
console.log(displayCity(place, "en")); // Moscow · Russia
```

[Latin yazımları](../latin.json) yalnızca yerel addan farklıysa saklanır. Kaynağa göre yerleşik bir Latin yazımı veya çevriyazı kullanılır. 3 kayıtta yerel alfabe doğrulanamadığı için her iki alan da kaynağın Latin yazımını içerir. Arama eski yazımları da kapsar.

## Arama

```js
import { createLocationSearch, createCityLabeler } from "@azanair/location-catalog";

const search = createLocationSearch("tr");
const results = search("m.ereglisi");
const label = createCityLabeler("tr");
console.log(results.map(label));
```

Her arayüz dili için dizini bir kez oluşturun. Kimlik, güncel ad, çeviri veya eski yer adıyla arama yapabilirsiniz. Arama büyük ve küçük harfleri, Latin harflerindeki aksanları ve noktalama işaretlerini ayırt etmez. Eski adlar yalnızca arama içindir. Önce tam kimlik, ardından tam yer adı, ad başlangıcı, tam bölge veya ülke ve diğer kısmi eşleşmeler gelir. Aynı grupta katalog sırası korunur.

Seçim listesi için her dilde bir kez `createCityLabeler` çağırın. Yalnızca aynı görünen etiketlere koordinat ve kimlik ekler. Seçimi kaydederken `row.id` kullanın.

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
| QK8QG · Horst | Nokta Heinsberg’deki Horst’u gösterir. Hückelhoven’da da bir Horst vardır. |
| AXHY6 · Mabula | Kayıt çiftliği gösterir. |
| K4NCS · Amur | Bölgesel nokta 54° K, 128° D. Asia/Yakutsk 2027’de UTC+9 kullanır. |
| U3YA6 · Marl-Hamm | Ad Marl’ı işaret eder. Haltern’de de Hamm adında bir yer vardır. |
| SXHWY · Pingxiang | Nokta Jiangxi’deki şehri gösterir. |

[Konum incelemesi](../LOCATION-REVIEW.md) kayıt seçimlerini açıklar.

## Kaynak koddan kurulum

1.4.1 kaynak kodunu indirin ve depo kökünde Node.js 24 kullanın.

Aynı veriyi kullanmak için [manifest.json](../manifest.json) içindeki sürümü ve dosya özetlerini sabitleyin. Depo kökünde `node verify.mjs` ile dosya özetlerini, kimlikleri, koordinat aralıklarını, saat dilimlerini ve yinelenen kayıtları kontrol edin.

```sh
npm ci --ignore-scripts
npm run check
npm pack
```

Arşivi başka bir projede `npm install /path/to/azanair-location-catalog-1.4.1.tgz` ile kurabilirsiniz. Paketi npm’e yayımlamanız gerekmez.
