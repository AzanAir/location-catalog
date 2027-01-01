import assert from "node:assert/strict";
import test from "node:test";
import { locations, localizedCity, createLocationSearch, createCityLabeler, locationNames, displayCity } from "./index.mjs";
import translations from "./translations.json" with { type: "json" };

const byId = new Map(locations.map(p => [p.id, p]));
const languages = "tr en ar id ur bn fr de ms fa ru es".split(" ");
const label = (id, language) => localizedCity(byId.get(id), language);

test("use current spellings and keep disambiguating regions", () => {
  for (const language of languages) {
    for (const [id, name] of Object.entries({
      CANEP: "Kaynaşlı", "99KRJ": "Silivri", MM33S: "İznik",
      HCAZS: "Şebinkarahisar", "3P5GT": "Marmaraereğlisi",
    })) assert.equal(label(id, language).split(" · ")[0], name);
    assert.notEqual(label("7G83P", language), label("SXHWY", language));
  }
  assert.equal(label("BJU89","tr-TR"), "İstanbul · Türkiye");
  assert.equal(label("3MXLP","tr"), "Münih · Bayern · Almanya");
  assert.equal(label("8EVW8","en"), "Maišiagala · Lithuania");
  assert.equal(label("9TBAN","tr"), "Mekke · Suudi Arabistan");
  assert.equal(label("XARNW","en-US"), "Medina · Saudi Arabia");
  assert.match(label("TXQ2U","ar"), /^تشيانغ ماي · /);
  assert.equal(label("EV4EK","ms").split(" · ")[0], "Asunción");
  assert.equal(label("7MVCZ","ru").split(" · ")[0], "Hatay");
  assert.equal(label("BJU89","ja"), byId.get("BJU89").city);
});

test("translations have valid IDs, language tags and scripts", () => {
  for (const [id, names] of Object.entries(translations)) {
    assert.ok(byId.has(id));
    for (const [lang, text] of Object.entries(names)) {
      assert.ok(languages.includes(lang));
      assert.equal(text, text.trim().normalize("NFC"));
      assert.doesNotMatch(text, /[·\p{Cc}]/u);
      const script = ({ar:"Arabic", ur:"Arabic", fa:"Arabic", bn:"Bengali", ru:"Cyrillic"})[lang] ?? "Latin";
      assert.ok([...text].filter(ch => /\p{L}/u.test(ch)).every(ch =>
        new RegExp("\\p{Script=" + script + "}", "u").test(ch)), id);
      assert.match(text, new RegExp("\\p{Script=" + script + "}", "u"), id);
    }
  }
});

test("every locale resolves for every location", () => {
  for (const lang of languages) for (const row of locations) {
    const label = localizedCity(row, lang);
    assert.ok(label && !/undefined|null|Withboiling|Siliviri|Koloneia|Nicaea/.test(label), row.id);
    if (row.city.includes(" · ")) {
      assert.equal(label.split(" · ")[0], translations[row.id]?.[lang] ?? row.city.split(" · ")[0]);
    }
  }
});

test("district spellings follow the local administrations in every fallback", () => {
  for (const lang of languages) {
    for (const [id, name] of Object.entries({
      GR2D4: "Dilovası", UEP8K: "Şefaatli", CX58S: "Doğubayazıt", "2YMH2": "Mihalıççık",
    })) assert.equal(label(id, lang).split(" · ")[0], name);
  }
  assert.equal(label("7ZFJZ", "tr"), "熊本 · Japonya");
  assert.equal(label("7ZFJZ", "en"), "Kumamoto · Japan");
  assert.equal(label("B3KRY", "en"), "Fuyu · China");
});

test("distant namesakes keep their regions across languages", () => {
  for (const lang of languages) {
    for (const [a, b] of [
      ["RAFGJ", "U69GS"], ["R9ZLM", "WLKWQ"], ["2HDSH", "TAE7U"],
      ["UKQWN", "MVRMB"], ["YSQEQ", "3T647"],
    ]) {
      assert.notEqual(label(a, lang), label(b, lang));
      for (const id of [a, b]) {
        const parts = label(id, lang).split(" · ");
        assert.equal(parts.length, 3);
        assert.equal(parts[1], byId.get(id).city.split(" · ")[1]);
      }
    }
  }
});

test("current names and translated city names survive country formatting", () => {
  for (const [id, lang, name] of [
    ["2MJMA","en","Andalyp"], ["8VUUD","en","Peterhof"], ["X9F5M","fr","Bettembourg"],
    ["5YXM3","en","Xuzhou"], ["SJYQP","ru","Бразилиа"], ["D54QK","bn","মেক্সিকো সিটি"],
    ["9QC9C","tr","Kazablanka"], ["6AVGD","tr","Đà Lạt"], ["3R5MZ","ar","ترييستي"],
    ["UGCH7","ar","Zwickau"], ["2TPD2","bn","অসলো"],
  ]) assert.equal(label(id,lang).split(" · ")[0], name);
});

test("search accepts old names, localized labels, IDs and accent-free spelling", () => {
  const search = createLocationSearch("tr");
  for (const [query, id] of [
    ["m.ereglisi","3P5GT"], ["kasablanka","9QC9C"], ["simbirsk","RRX7J"],
    ["kaynasli duzce","CANEP"], ["إسطنبول","BJU89"], ["bju89","BJU89"],
    ["da lat","6AVGD"], ["naestved","BDW9C"], ["JOEUF","VJ756"], ["uskup","FRZNG"],
    ["Мурманск","3EBFT"],
  ]) assert.ok(search(query).some(row => row.id === id), query);
  assert.deepEqual(search("   "), []);
  assert.equal(search("Simbirsk")[0].city.split(" · ")[0], "Ульяновск");
});

test("reviewed same-name pairs retain separate searchable points", () => {
  const search = createLocationSearch("en");
  for (const [a,b] of [
    ["5NBYB","BXTUY"], ["WNTUP","D5D5B"],
    ["2RMPC","QM34Z"], ["5C3PT","8E7RP"], ["89NFP","LCJPA"], ["8LUZJ","DBA8W"],
    ["8RULA","8SGYJ"], ["ER62F","TVCG4"], ["JTDAC","T96DM"], ["LVH7C","SLTK9"],
    ["MKMCS","NNTRW"], ["RRX7J","YW5E4"], ["SCQ3F","X7QJT"],
  ]) {
    const ids = search(label(a,"en")).map(row => row.id);
    assert.ok(ids.includes(a) && ids.includes(b));
    assert.notDeepEqual([byId.get(a).latitude, byId.get(a).longitude],
      [byId.get(b).latitude, byId.get(b).longitude]);
  }
});

test("reviewed names replace historical labels while preserving search", () => {
  const search = createLocationSearch("en");
  for (const [id, oldName, current] of [
    ["4N4AW", "SOOG", "Согог"],
    ["4N4AW", "Suoku", "Согог"],
    ["5NBYB", "Tarhatay", "Ойгор"],
    ["WNTUP", "Beleu", "Билүү"],
    ["2R69T", "Semenovka", "Кожояр-Ата"],
    ["5KBF2", "Glinkovo", "Ақбастау"],
    ["KSRCS", "Atabay", "Қарнақ"],
    ["JN7W2", "Akhmetau", "Akhmet"],
    ["H86GQ", "Quierscheid", "Quierschied"],
  ]) {
    assert.equal(label(id, "en").split(" · ")[0], current);
    assert.ok(search(oldName).some(row => row.id === id), oldName);
  }
  assert.equal(label("9WGAQ", "tr").split(" · ")[0], "Kerbela");
});

test("follow-up distinguishes places, regional labels and old search names", () => {
  const search = createLocationSearch("tr");
  for (const [id, query, name] of [
    ["2JKQL", "Horsens", "Langholt"],
    ["5LVNT", "Horsens", "Horsens"],
    ["K8LTR", "Olsnitz", "Moschendorf"],
    ["KNUM4", "Akwa", "Akwa Ibom"],
    ["P5G6T", "St. Veit der Glan", "St. Veit an der Glan"],
    ["PGQY8", "Sangli", "Soungli"],
    ["VFYPZ", "Kānpur", "खानपुर"],
    ["LLBBT", "Rezaiyeh", "چاه سیدائی"],
    ["LDKRW", "Koksaray", "Көксарай"],
    ["WPX6X", "Karasu", "Кара-Суу"],
  ]) {
    assert.equal(label(id, "tr").split(" · ")[0], name);
    assert.ok(search(query).some(row => row.id === id), query);
  }
  assert.equal(label("WPX6X", "en"), "Kara-Suu · Chüy · Kyrgyzstan");
  for (const q of ["Karasu Biskek", "Kara-Suu Bishkek", "Kara-Suu Chuy"])
    assert.ok(search(q).some(row => row.id === "WPX6X"), q);
  assert.equal(new Set(["WPX6X","WLKWQ","R9ZLM"].map(id => label(id,"en"))).size, 3);
  assert.equal(label("SR7VG", "de"), "Syrakus · Italien");
  assert.equal(label("JP9EY", "es"), "Nagasaki · Japón");
});

test("every primary name has a Latin form and all 12 display locales resolve", () => {
  for (const row of locations) {
    const { local, latin, translations: names } = locationNames(row);
    assert.equal(local, row.city.split(" · ")[0]);
    assert.match(latin, /\p{Script=Latin}/u, row.id);
    assert.equal(latin, latin.trim().normalize("NFC"), row.id);
    for (const ch of latin) {
      if (/\p{L}/u.test(ch)) assert.match(ch, /\p{Script=Latin}/u, row.id);
    }
    assert.ok(!Object.values(names).includes(local), row.id);
    for (const language of languages) {
      const shown = displayCity(row, language);
      assert.ok(shown && !/undefined|null/.test(shown), row.id);
      if (row.city.includes(" · ")) {
        const first = shown.split(" · ")[0];
        if (names[language]) assert.equal(first, names[language], row.id);
        else if (["en","tr","es","fr","id","de","ms"].includes(language))
          assert.equal(first, latin, row.id);
        else assert.ok(first === local || first === latin, row.id);
      }
    }
  }
});

test("romanization, language-specific names and historical aliases stay distinct", () => {
  const search = createLocationSearch();
  for (const [id, local, latin, en, tr] of [
    ["629V5","Москва","Moskva","Moscow","Moskova"],
    ["XPNZV","東京","Tōkyō","Tokyo","Tokyo"],
    ["35Z5Y","القاهرة","Al-Qāhirah","Cairo","Kahire"],
    ["PALSX","الرياض","Ar-Riyāḍ","Riyadh","Riyad"],
    ["2WFPN","Αθήνα","Athína","Athens","Atina"],
  ]) {
    const row = byId.get(id);
    const names = locationNames(row);
    assert.equal(names.local,local);
    assert.equal(names.latin,latin);
    assert.equal(displayCity(row,"en-US").split(" · ")[0],en);
    assert.equal(displayCity(row,"tr-TR").split(" · ")[0],tr);
    for (const term of [local,latin,en,tr])
      assert.ok(search(term).some(r=>r.id===id),term);
  }
  assert.equal(displayCity(byId.get("7ZFJZ"),"tr"),"Kumamoto · Japonya");
  assert.equal(displayCity(byId.get("7ZFJZ"),"ja"),byId.get("7ZFJZ").city);
  assert.equal(displayCity(byId.get("629V5"),"ru").split(" · ")[0],"Москва");
  assert.ok(search("Tuytepa").some(r=>r.id==="JJ9AF"));
  assert.equal(locationNames(byId.get("JJ9AF")).local,"Nurafshon");
  assert.equal(locationNames(byId.get("NW6VX")).latin,"Kropyvnytskyi");
  assert.equal(locationNames(byId.get("JLG4N")).local,"Siskiyou");
});

test("local script follow-up preserves search by the original spelling", () => {
  const search = createLocationSearch();
  for (const [id, local, latin] of [
    ["VFYPZ", "खानपुर", "Khanpur"],
    ["PGQY8", "Soungli", "Soungli"],
    ["46KBG", "Ак арал", "Ak-aral"],
    ["RXAPY", "Хөхтолгой", "Höhtolgoy"],
    ["KWZAP", "Дунд Уртын байшин", "Dumda Urtaiin Bayshing"],
    ["6C43T", "Улиаст", "Uliast"],
    ["7GQAD", "Нарст", "Narst"],
    ["ACCBW", "रायपुर", "Rāipur"],
    ["KWBB6", "Ихсүүж", "Ihsüüj"],
    ["Q6GS3", "Бошкенгаш", "Boshkengash"],
    ["YJPU5", "Булаг", "Bulag"],
    ["4N4AW", "Согог", "Sogog"],
    ["5NBYB", "Ойгор", "Oygor"],
    ["WNTUP", "Билүү", "Bilüü"],
    ["RRT73", "Қызық", "Kyzyk"],
    ["5RGVA", "Ақши", "Aqshi"],
    ["R42R9", "Khoilik", "Khoilik"],
  ]) {
    const names = locationNames(byId.get(id));
    assert.equal(names.local, local);
    assert.equal(names.latin, latin);
    for (const term of [local, latin])
      assert.ok(search(term).some(row => row.id === id), term);
  }
  assert.ok(search("Akshiy").some(row => row.id === "5RGVA"));
  assert.equal(label("5RGVA", "en"), "Aqshi · Kazakhstan");
  assert.equal(label("5RGVA", "ru"), "Акши · Казахстан");
  assert.equal(label("RRT73", "ru"), "Кызык · Казахстан");
  assert.ok(search("Кызык").some(row => row.id === "RRT73"));
  assert.equal(label("VFYPZ", "en"), "Khanpur · India");
  assert.equal(label("PGQY8", "en"), "Soungli · Jammu and Kashmir · India");
  assert.equal(label("ACCBW", "en"), "Raipur · India");
});

test("exact city names precede districts without removing other matches", () => {
  const search = createLocationSearch("tr");
  for (const term of ["İstanbul", "Ankara", "İzmir", "Iğdır"]) {
    const results = search(term);
    assert.ok(results.length > 1);
    assert.equal(displayCity(results[0], "tr"), term + " · Türkiye");
    assert.equal(search(results[0].id.toLowerCase())[0], results[0]);
    assert.equal(new Set(results).size, results.length);
  }
  assert.equal(search("  izmir  ")[0], search("İzmir")[0]);
  assert.ok(search("ankara evren").some(row => row.city.startsWith("Evren · ")));
});

test("selection labels distinguish every catalog ID in each supported language", () => {
  for (const language of languages) {
    const format = createCityLabeler(language);
    assert.equal(new Set(locations.map(format)).size, locations.length);
    assert.equal(format(byId.get("T98RR")), displayCity(byId.get("T98RR"), language));
  }
  const format = createCityLabeler("tr");
  assert.match(format(byId.get("2RMPC")), /34\.691802, 135\.50506 · 2RMPC$/);
});

test("historical spellings stay searchable without confusing Kaédi and Zouérat", async () => {
  const { default: historical } = await import("./research/legacy-search.json", { with: { type: "json" } });
  const search = createLocationSearch("tr");
  for (const [id, term] of Object.entries(historical))
    assert.ok(search(term).some(row => row.id === id), id);
  for (const [term, id] of [["Semerkand","KFMB4"], ["Çobanbey","WKKL8"], ["Cinderes","Z7RVL"],
    ["Tuxtla Gutierrez","C984L"], ["Kaedi","VJKGY"], ["Zouerate","R64U3"]])
    assert.ok(search(term).some(row => row.id === id), term);
  assert.ok(!search("Zouerate").some(row => row.id === "VJKGY"));
  assert.equal(locationNames(byId.get("C984L")).local, "Tuxtla Gutiérrez");
});

test("Brooklyn in Cattaraugus and Brooklyn in NYC retain distinct IDs and points", () => {
  for (const [id, lat, lon] of [["LCJPA",42.43312,-78.74836],["89NFP",40.6501,-73.94958]]) {
    const p = locations.find(row => row.id === id);
    assert.deepEqual([p.latitude,p.longitude,p.timezone], [lat,lon,"America/New_York"]);
  }
});

test("province terms disambiguate the Mongolian Altay aliases without moving either record",()=>{
  for(const locale of ["en","tr","mn"]){
    const search=createLocationSearch(locale);
    const ids=q=>search(q).filter(row=>row.countryCode==="MN").map(row=>row.id);
    assert.deepEqual(ids("Altay"),["3A9RX","AP9XQ"]);
    for(const q of ["Altai","Алтай"])assert.deepEqual(ids(q),["AP9XQ","3A9RX"],q);
    for(const q of ["Altay (Govi Altay)","Gobi Altai","Говь-Алтай","AP9XQ"])
      assert.deepEqual(ids(q),["AP9XQ"],q);
    for(const q of ["Altay (Bayan Olgey)","Bayan-Ölgii Altay","Altai Bayan Olgii","Баян-Өлгий Алтай","Чихэртэй Баян-Өлгий","3A9RX"])
      assert.deepEqual(ids(q),["3A9RX"],q);
    assert.equal(search("Govi Altay")[0],byId.get("AP9XQ"));
    assert.equal(search("Altay Bayan Olgey")[0],byId.get("3A9RX"));
  }
});
