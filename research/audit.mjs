import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const [file,output]=process.argv.slice(2);
if(!file) throw Error("Usage: node research/audit.mjs <units.geojson> [out.json]");
import {createCountryLookup} from "../country.mjs";
import locations from "../locations.json" with {type:"json"};
const source=JSON.parse(readFileSync(file));
const boundaries={type:"FeatureCollection",features:source.features
 .filter(f=>/^[A-Z]{2}$/.test(f.properties.ISO_A2_EH))
 .map(f=>({...f,properties:{countryCode:f.properties.ISO_A2_EH}}))};
const lookup=createCountryLookup([],boundaries);
const conflicts=[];
for(const {id, city, latitude, longitude,countryCode} of locations){
 const onMap=lookup(latitude,longitude);
 if(onMap!==countryCode) conflicts.push({id,city,countryCode,onMap});
}
console.log(conflicts.length,conflicts.filter(c=>c.onMap===null).length,conflicts.filter(c=>c.onMap).slice(0,7));
if(output) writeFileSync(output,JSON.stringify(conflicts,null,2));
const combined=createCountryLookup(locations,boundaries);
for (const p of locations) assert.equal(combined(p.latitude,p.longitude),p.countryCode);
assert.ok(!conflicts.some(row => row.id === "3Y23L"), "Seattle must be on land");
// George Town is on the Tamar estuary and is covered by CGAZ.
assert.equal(conflicts.find(row => row.id === "PTELT")?.onMap, null);
assert.equal(conflicts.length,189);
assert.equal(conflicts.filter(c=>c.onMap===null).length,137);
