// Inspect the actual tarball, then install it into an isolated consumer.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const temp = mkdtempSync(join(tmpdir(), "azanair-consumer-"));
function npm(cwd, ...args) {
  return execFileSync(process.execPath, [process.env.npm_execpath, ...args,
    "--offline", "--ignore-scripts", "--no-audit", "--no-fund"], {cwd, encoding:"utf8"});
}
try {
  const [tar] = JSON.parse(npm(process.cwd(), "pack", "--json", "--pack-destination", temp));
  assert.equal(tar.name, pkg.name);
  assert.equal(tar.version, pkg.version);
  const files = tar.files.map(f => f.path);
  const allowed = new Set(["README.md","LICENSE","package.json",...pkg.files]);
  for (const file of files) {
    assert.ok(allowed.has(file.split("/")[0]), file);
    assert.doesNotMatch(file, /(?:^|\/)(?:node_modules|\.env|test|research|site)(?:\/|$)|\.(?:map|pem|tgz)$/);
  }
  for (const entry of allowed)
    assert.ok(files.some(f => f === entry || f.startsWith(entry + "/")), entry);
  writeFileSync(join(temp,"package.json"), JSON.stringify({private:true,type:"module"}));
  npm(temp,"install",join(temp,tar.filename));
  writeFileSync(join(temp,"check.mjs"), `import assert from "node:assert/strict";
import { locations, createCountryLookup, localizedCity, createLocationSearch, createCityLabeler, locationNames, displayCity } from "@azanair/location-catalog";
import manifest from "@azanair/location-catalog/manifest.json" with {type:"json"};
import { createCountryLookup as direct } from "@azanair/location-catalog/country";
assert.equal(direct,createCountryLookup);
import latin from "@azanair/location-catalog/latin.json" with {type:"json"};
assert.equal(locationNames(locations.find(p => p.id === "629V5")).latin, "Moskva");
assert.equal(latin["629V5"], "Moskva");
assert.equal(displayCity(locations.find(p => p.id === "7ZFJZ"),"tr"),"Kumamoto · Japonya");
assert.equal(locations.length,manifest.counts.districts);
assert.equal(localizedCity(locations.find(p => p.id === "CANEP"), "tr-TR"), "Kaynaşlı · Düzce · Türkiye");
assert.equal(createLocationSearch("tr")("m.ereglisi")[0].id, "3P5GT");
assert.equal(createLocationSearch("tr")("ankara")[0].id, "T98RR");
assert.equal(new Set(locations.map(createCityLabeler("tr"))).size, locations.length);
const lookup = direct(locations);
for (const p of locations) assert.equal(lookup(p.latitude,p.longitude),p.countryCode);
`);
  for (const file of files.filter(path => path.endsWith(".md"))) {
    const path = join(temp,"node_modules",pkg.name,file);
    for (const [,link] of readFileSync(path,"utf8").matchAll(/\]\(([^)#]+)[^)]*\)/g)) {
      if (!link.includes("://")) assert.ok(existsSync(resolve(dirname(path),link)),file+" → "+link);
    }
  }
  execFileSync(process.execPath, ["check.mjs"], {cwd:temp, stdio:"inherit"});
  console.log(tar.name, tar.version, files.length, "files", tar.integrity);
} finally {
  rmSync(temp,{recursive:true,force:true});
}
