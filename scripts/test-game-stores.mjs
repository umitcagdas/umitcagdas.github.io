import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const get = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const catalog = get("projeler/index.html").split('id="oyunlar"')[1].split("</section>")[0];
const apps = [
  [6785009534, "com.umitcagdas.pistionline", "pistionline"],
  [6815098505, "com.cagdasbt.tavlaonline", "tavlaonline"],
  [6817348276, "com.cagdasbt.pisyedilionline", "pisyedilionline"],
  [6817375783], [6809135632], [6773098179], [6834427224],
  [6826906067], [6829047820], [6838192741],
];
assert(get("index.html").includes('href="/projeler/#oyunlar"'));
assert.equal((catalog.match(/href="https:\/\/apps\.apple\.com\/app\//g) || []).length, apps.length);
assert.equal((catalog.match(/href="https:\/\/play\.google\.com\/store\/apps\/details/g) || []).length, apps.filter(x => x[1]).length);
for (const [id, pkg, dir] of apps) {
  const ios = "https://apps.apple.com/app/id" + id;
  assert(catalog.includes(ios), ios);
  if (!pkg) continue;
  const android = "https://play.google.com/store/apps/details?id=" + pkg;
  const pages = [catalog, get(dir + "/index.html"), get(dir + "/assets/i18n-home.js")];
  if (dir !== "tavlaonline") pages.push(get(dir + "/updates/index.html"), get(dir + "/indir/index.html"));
  if (dir === "pisyedilionline") pages.push(get(dir + "/assets/i18n-updates.js"));
  for (const content of pages) {
    assert(content.includes(ios) && content.includes(android), dir);
    assert.doesNotMatch(content, /iOS için hazırlanıyor|In development for iOS|App Store link coming soon/);
  }
}
for (const page of ["arkadaslarla-pisti", "pisti-nasil-oynanir"]) {
  const guide = get("pistionline/" + page + ".html");
  assert(guide.includes("details?id=com.umitcagdas.pistionline"));
  assert(guide.includes("https://pisti.umitcagdas.com/indir/"));
}
assert(get("pisyedilionline/index.html").includes('href="https://pisyedili.umitcagdas.com/indir/">Telefonuna indir</a>'));
assert(!get("projeler/index.html").includes("iPhone, iPad ve web · Penaltı düellosu"));
for (const lang of ["", "de/", "el/", "en/", "es/", "fr/", "it/", "nl/", "pt/", "sq/"]) {
  const page = get("11-metre/" + lang + "index.html");
  assert(page.includes("https://apps.apple.com/app/id6834427224") && !page.includes("/oyna/"));
}
console.log("10 games, 13 listings, localized game pages and Pişti guides verified.");
