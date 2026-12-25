(function (browser) {
  'use strict';

  const url = new URL(browser.location.href);
  const params = url.searchParams;
  const isTurkish = (params.get('lang') || 'tr').toLowerCase().split('-')[0] === 'tr';
  const page = browser.document;

  if (!isTurkish) {
    page.documentElement.lang = 'en';
    for (const element of page.querySelectorAll('[data-en]')) {
      element.textContent = element.dataset.en;
    }
    for (const link of page.querySelectorAll('a[data-keep-language]')) {
      const target = new URL(link.href);
      target.searchParams.set('lang', 'en');
      link.href = target.href;
    }
  }

  if (url.hostname !== 'pisyedili.umitcagdas.com') return;

  const stores = {
    'app-store': page.getElementById('app-store-link'),
    'google-play': page.getElementById('google-play-link')
  };

  function trafficSource() {
    const source = (params.get('utm_source') || '').toLowerCase();
    if (['gclid', 'gbraid', 'wbraid', 'gad_campaignid'].some((key) => params.get(key)) ||
        ['google', 'google_ads', 'googleads'].includes(source)) {
      return 'google';
    }
    if (params.get('fbclid') || ['facebook', 'instagram', 'meta', 'fb', 'ig'].includes(source)) {
      return 'meta';
    }
    return 'untagged';
  }

  const source = trafficSource();
  const campaign = params.get('utm_campaign');
  const isMetaAd = source === 'meta' && params.get('utm_medium') === 'paid_social';
  const appStore = stores['app-store'];
  if (appStore && isMetaAd && campaign === 'pis_yedili_tr_ios') {
    appStore.href = 'https://apps.apple.com/app/apple-store/id6817348276?pt=128447399&ct=pis_yedili_meta_tr_ios&mt=8';
  }

  const googlePlay = stores['google-play'];
  if (googlePlay && isMetaAd && campaign === 'pis_yedili_tr_android') {
    const target = new URL(googlePlay.href);
    const referrer = new URLSearchParams({
      utm_source: 'meta',
      utm_medium: 'paid_social',
      utm_campaign: campaign
    });
    target.searchParams.set('referrer', referrer.toString());
    googlePlay.href = target.href;
  }

  const measurement = new URL('store-click.html', url);
  measurement.searchParams.set('source', source);

  function record(mode, store) {
    if (typeof browser.fetch !== 'function') return;
    measurement.searchParams.set('mode', mode);
    measurement.searchParams.set('store', store);
    browser.fetch(measurement.href, {
      keepalive: true,
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer'
    }).catch(() => {});
  }

  for (const [store, link] of Object.entries(stores)) {
    if (link) link.addEventListener('click', () => record('manual', store), { once: true });
  }

  const device = browser.navigator;
  const isAppleMobile = /iPhone|iPad|iPod/i.test(device.userAgent) ||
    (/Mac/i.test(device.platform || '') && Number(device.maxTouchPoints) > 1);
  let store;
  if (/Android/i.test(device.userAgent)) store = 'google-play';
  else if (isAppleMobile) store = 'app-store';

  const storeLink = stores[store];
  if (!storeLink || params.get('manual') === '1') return;

  const status = page.getElementById('device-status');
  if (status) {
    const name = store === 'google-play' ? 'Google Play' : 'App Store';
    status.textContent = isTurkish
      ? `${name} açılıyor. Gerekirse mağaza düğmesine dokun.`
      : `Opening ${name}. Tap the store button if needed.`;
  }
  record('auto', store);
  browser.location.replace(storeLink.href);
})(window);
