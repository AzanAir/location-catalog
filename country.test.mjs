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
