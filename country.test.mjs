import test from "node:test";
import assert from "node:assert/strict";
import locations from "./locations.json" with {type:"json"};
import {createCountryLookup} from "./country.mjs";

const square = (a,b) => [[a,a],[b,a],[b,b],[a,b],[a,a]];
const feature = (countryCode, coordinates, type="Polygon") => ({
  type:"Feature", properties:{countryCode}, geometry:{type,coordinates},
});
const collection = (...features) => ({type:"FeatureCollection",features});

test("every catalog point resolves and nearby unknown points stay unknown", () => {
  const lookup = createCountryLookup(locations);
  for (const p of locations) assert.equal(lookup(p.latitude,p.longitude),p.countryCode);
  assert.equal(lookup(0,0),null);
  assert.throws(()=>lookup(92,0),RangeError);
  const conflict = createCountryLookup([locations[0],{...locations[0],countryCode:"FR"}]);
  assert.equal(conflict(locations[0].latitude,locations[0].longitude),null);
});

test("holes, islands, overlaps, borders and coordinate order", () => {
  const lookup = createCountryLookup([],collection(
    feature("FR",[square(0,5),square(1,2)]),
    feature("ES",[[square(4,6)],[[[10,0],[12,0],[12,1],[10,1],[10,0]]]],"MultiPolygon")));
  assert.equal(lookup(3,3),"FR");
  assert.equal(lookup(1.5,1.5),null);
  assert.equal(lookup(1.5,1),null);
  assert.equal(lookup(4.5,4.5),null);
  assert.equal(lookup(0,1),null);
  assert.equal(lookup(.5,11),"ES");
  assert.equal(lookup(11,.5),null);
  assert.throws(()=>createCountryLookup([],collection(feature("US",[
    [[179,1],[-179,1],[-179,0],[179,1]]]))),/antimeridian/);
});

test("the reviewed namesakes stay distinct and in their respective areas", () => {
  const regions = [
    ["D777A",43.43,70.78], ["J7TC3",52.34,75.06], ["9AEZF",43.98,77.46],
    ["QU2TK",43.25,76.91], ["7G83P",22.10,106.76], ["SXHWY",27.64,113.85],
    ["AKV3C",51.68,7.82], ["U3YA6",51.68,7.13], ["HWYEZ",47.15,7.40],
    ["YZTQK",47.26,8.85], ["FA8J3",51.72,75.32], ["ZEGYR",51.46,75.80],
    ["QK8QG",51.03,6.18], ["AXHY6",-24.86,27.97], ["K4NCS",54,128],
  ];
  for (const [id,lat,lon] of regions) {
    const row = locations.find(r=>r.id===id);
    assert.ok(row && Math.abs(row.latitude-lat)<0.01 && Math.abs(row.longitude-lon)<0.01,id);
  }
  assert.equal(locations.find(r=>r.id==="K4NCS").timezone,"Asia/Yakutsk");
});

test("corrected catalog points stay near their reviewed settlements", () => {
  const expected = [
    ["3CSRP", 47.24185, 8.64406], // Au · Zürich · Switzerland
    ["7JTUW", 48.46976, 12.99498], // Asbach · Bayern · Germany
    ["LDKRW", 42.65137, 68.15516], // Көксарай · Turkistan · Kazakhstan
    ["R42R9", 49.3, 89.71667], // Khoilik · Mongolia
    ["R9ZLM", 41.12865, 75.67989], // Кара-Суу · Naryn · Kyrgyzstan
    ["WPX6X", 43.04934, 73.9182], // Кара-Суу · Chüy · Kyrgyzstan
    ["4YE2J", 47.504, 110.173], // Өлзийт
    ["5LVNT", 55.861, 9.850], // Horsens
    ["BWKXK", 48.950, 9.100], // Bissingen an der Enz
    ["DF92J", 38.622, 35.183], // İncesu
    ["H86GQ", 49.317, 7.050], // Quierschied
    ["J7U6G", 41.619, 45.922], // სიღნაღი
    ["KRKFA", 48.697, 8.135], // Bühl
    ["P5G6T", 46.768, 14.360], // St. Veit an der Glan
    ["PFJTT", 48.329, 9.332], // Hohenstein-Oberstetten
    ["PTCH3", 42.342, 78.006], // Кызыл-Суу
    ["QX8NF", 47.707, 106.953], // Зуунмод
    ["UY3ER", 48.167, 14.517], // Sankt Valentin
    ["VM3W4", 42.836, 71.521], // Қызылқайнар
    ["W7A4N", 48.114, 14.568], // Haag
  ];
  for (const [id, lat, lon] of expected) {
    const row = locations.find(r => r.id === id);
    assert.ok(row && Math.abs(row.latitude - lat) < 0.005 &&
      Math.abs(row.longitude - lon) < 0.005, id);
  }
});

test("Khoilik keeps Bayan-Ölgii civil time throughout 2027", () => {
  const { timezone } = locations.find(row => row.id === "R42R9");
  assert.equal(timezone, "Asia/Hovd");
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  for (let day = 1; day <= 365; day++) {
    assert.equal(hour.format(Date.UTC(2027, 0, day)), "07:00", "day " + day);
  }
});

test("the reviewed zones follow regional boundaries and border clock rules", () => {
  const expected = {
    "7X5UZ":"America/Matamoros", AP9XQ:"Asia/Ulaanbaatar", SCQ3F:"Asia/Ulaanbaatar",
    X7QJT:"Asia/Ulaanbaatar", "4FES9":"America/Mexico_City", H3X82:"America/Mexico_City",
    GVE6L:"America/Mexico_City", UAE2Z:"America/Monterrey", "5CN9D":"Asia/Tashkent",
    NBSQD:"Asia/Bangkok", BW7Z3:"Asia/Shanghai", KS2K8:"Europe/Moscow",
  };
  const points = new Map(locations.map(row => [row.id, row]));
  for (const [id, zone] of Object.entries(expected)) assert.equal(points.get(id).timezone, zone);
  const localHour = (id,month) => new Intl.DateTimeFormat("en-GB", {
    timeZone:points.get(id).timezone, hour:"2-digit", hourCycle:"h23",
  }).format(Date.UTC(2027,month,15,12));
  assert.equal(localHour("7X5UZ",0),"06");
  assert.equal(localHour("7X5UZ",6),"07");
  for (const month of [0,6]) {
    assert.equal(localHour("AP9XQ",month),"20");
    assert.equal(localHour("R42R9",month),"19");
  }
});

test("district seats and retained namesakes have distinct reference points", () => {
  const byID = new Map(locations.map(p=>[p.id,p]));
  for (const [id,lat,lon] of [
    ["A4CDX",38.22498,42.4183], ["XBKTW",37.23336,37.94546],
    ["MSAVZ",36.9585,28.6889], ["ZY2RX",41.269,41.14002],
    ["XQBBH",39.63742,46.54977], ["JLG4N",42.065224,-122.604131],
    ["Y4Z9C",35.308401,113.922729], ["VKWB9",43.455135,41.741657],
  ]) {
    const row = byID.get(id);
    assert.deepEqual([row.latitude,row.longitude],[lat,lon],id);
  }
});

test("every ID and country pair from the first 8,490-row release is retained", async () => {
  const { createHash } = await import("node:crypto");
  // v1.1.0, sorted so reordering or relabeling does not break the check.
  const pairs = locations.map(row => row.id + " " + row.countryCode).sort();
  assert.equal(createHash("sha256").update(pairs.join("\n")).digest("hex"),
    "100b71dcf7c577ab9d7f110cbc5d0c57a75added45685bb6997bb33459f7646d");
});

test("Seattle uses the land reference instead of the offshore point", () => {
  const row = locations.find(r => r.id === "3Y23L");
  assert.deepEqual([row.latitude, row.longitude, row.timezone],
    [47.60621, -122.33207, "America/Los_Angeles"]);
});

test("reviewed settlement and district points retain their IDs and clocks", () => {
  for (const [id, countryCode, timezone, latitude, longitude] of [
    ["3EBFT", "RU", "Europe/Moscow", 68.96778, 33.09922],
    ["WP2YG", "NO", "Europe/Oslo", 67.28267, 14.37513],
    ["NMV5Q", "RU", "Europe/Moscow", 67.615433, 33.67265],
    ["NJCPV", "NO", "Europe/Oslo", 68.79833, 16.54165],
    ["ERCVS", "FI", "Europe/Helsinki", 66.10856, 28.17186],
    ["NU4FZ", "PG", "Pacific/Port_Moresby", -7.75854, 147.59593],
    ["QWGZH", "SG", "Asia/Singapore", 1.28967, 103.85007],
    ["QXCX7", "DE", "Europe/Berlin", 49.04839, 8.9975],
  ]) {
    const row = locations.find(r => r.id === id);
    assert.deepEqual([row.countryCode, row.timezone, row.latitude, row.longitude],
      [countryCode, timezone, latitude, longitude], id);
  }
});
