import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyTarget} from './worker.mjs';
test('old URLs reach the game with their original incoming tags',()=>{
  for (const [name, site] of Object.entries({batakonline:'batak', tavlaonline:'tavla', pistionline:'pisti', '11-metre':'11metre', ellibironline:'ellibir', hexforge:'hexforge', pisyedilionline:'pisyedili'})) {
    for (const host of ['umitcagdas.com','www.umitcagdas.com']) {
      for (const suffix of ['', '/', '/index.html']) {
        assert.equal(legacyTarget(new URL('https://' + host + '/' + name + suffix + '?lang=en&q=a%2Bb')), 'https://' + site + '.umitcagdas.com/?lang=en&q=a%2Bb');
      }
    }
  }
});
test('unrelated subpaths stay with the origin',()=>{
  for (const path of ['/tavlaonline/assets/gameplay.webp','/batakonline/privacy.html','/pistionline/indir/store-click.html','/11-metre/terms.html','/projeler/','/tavlaonline-backup/']) {
    assert.equal(legacyTarget(new URL('https://umitcagdas.com' + path)),null);
  }
});
