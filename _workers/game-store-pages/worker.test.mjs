import {test} from "node:test";
import assert from "node:assert/strict";
import {assetFor} from "./worker.mjs";
for (const game of ["batak", "hexforge", "pisyedili"]) {
  const host = "https://" + game + ".umitcagdas.com";
  test(game + " exposes only the public game landing files", () => {
    const root = host + "/";
    for (const p of ["", "?lang=en", "index.html?utm_source=web"]) {
      assert.equal(assetFor(new Request(root+p)), "/"+game+"/index.html");
    }
    assert.equal(assetFor(new Request(root+"assets/i18n-home.js?v=1")),game==="hexforge" ? null : "/"+game+"/assets/i18n-home.js");
    assert.equal(assetFor(new Request(root+"updates/?lang=en")),game==="pisyedili" ? "/pisyedili/updates/index.html" : null);
    assert.equal(assetFor(new Request(root+"assets/i18n-updates.js?v=20261225")),game==="pisyedili" ? "/pisyedili/assets/i18n-updates.js" : null);
    for (const p of ["api","api/health","api/v1/","health","hubs/game","app-ads.txt",".well-known/apple-app-site-association","privacy","support","assets/logo.png","indir/","room/ABC234"]) {
      assert.equal(assetFor(new Request(root+p)),null);
    }
    assert.equal(assetFor(new Request(root,{method:"POST"})),null);
    assert.equal(assetFor(new Request(root,{headers:{Upgrade:"websocket"}})),null);
  });
}

import worker from "./worker.mjs";
test("only HexForge download URLs point to its fixed listing", async () => {
  for (const method of ["GET","HEAD"]) for (const path of ["/indir","/indir/?lang=en&return=example"]) {
    const result = await worker.fetch(new Request("https://hexforge.umitcagdas.com"+path,{method}));
    assert.equal(result.status,302);
    assert.equal(result.headers.get("location"),"https://apps.apple.com/app/id6838192741");
  }
});
test("Android association belongs only to Pis Yedili", () => {
  for (const game of ["batak","hexforge","pisyedili"]) {
    const link="https://"+game+".umitcagdas.com/.well-known/assetlinks.json";
    assert.equal(assetFor(new Request(link)),game === "pisyedili" ? "/pisyedili/assetlinks.json" : null);
    assert.equal(assetFor(new Request(link,{method:"POST"})),null);
    assert.equal(assetFor(new Request(link+"/")),null);
  }
});
