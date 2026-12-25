// Only publish the approved public pages. The API and legal pages stay at their existing origins.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../", import.meta.url));
const projects = process.env.GAME_PROJECTS || resolve(root, "..");
const sources = new Map([
  ["pisyedili", resolve(root, "pisyedilionline")],
  ["batak", resolve(projects, "BatakOyunuOnline/website")],
  ["hexforge", resolve(projects, "HexForge Arena/web/landing")],
]);
const dest = fileURLToPath(new URL("./.public/", import.meta.url));
rmSync(dest, {recursive:true, force:true});
for (const [game, folder] of sources) {
  const files = game === "hexforge" ? ["index.html"] : ["index.html", "assets/i18n-home.js"];
  if (game === "pisyedili") files.push("updates/index.html", "assets/i18n-updates.js");
  for (const file of files) {
    const content = readFileSync(resolve(folder,file),"utf8");
    const id = {pisyedili:"6817348276",batak:"6809135632",hexforge:"6838192741"}[game];
    if (file === "index.html" && !content.includes("https://apps.apple.com/app/id"+id)) throw Error("Unexpected game source: " + game);
    if (game === "pisyedili" && !content.includes("details?id=com.cagdasbt.pisyedilionline")) throw Error("Missing Google Play link");
    const target = resolve(dest,game,file);
    mkdirSync(dirname(target),{recursive:true});
    writeFileSync(target,content);
  }
}

// Use only the Play App Signing certificate list prepared for the published app.
const links = JSON.parse(readFileSync(resolve(projects, "PisYediliOnline/store/google-play/assetlinks.json"), "utf8"));
const target = links?.[0]?.target;
const fingerprints = target?.sha256_cert_fingerprints;
if (!Array.isArray(links) || links.length !== 1 ||
    !Array.isArray(links[0].relation) || links[0].relation.length !== 1 ||
    links[0].relation[0] !== "delegate_permission/common.handle_all_urls" ||
    target?.namespace !== "android_app" || target.package_name !== "com.cagdasbt.pisyedilionline" ||
    !Array.isArray(fingerprints) || !fingerprints.length ||
    !fingerprints.every(value => /^(?:[A-F0-9]{2}:){31}[A-F0-9]{2}$/.test(value))) {
  throw Error("Invalid Pis Yedili Play App Signing association");
}
writeFileSync(resolve(dest,"pisyedili/assetlinks.json"), JSON.stringify(links, null, 2) + "\n");
