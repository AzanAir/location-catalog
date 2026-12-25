import assert from "node:assert/strict";
import test from "node:test";
import { locations, localizedCity, createLocationSearch } from "./index.mjs";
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

test("all eleven same-name pairs retain separate searchable points", () => {
  const search = createLocationSearch("en");
  for (const [a,b] of [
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
    ["PGQY8", "Sangli", "Sangli"],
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
