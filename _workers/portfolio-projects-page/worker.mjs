// Redirect only the former game home pages. Leave ads, support, assets,
// analytics and legal documents on their current routes.
const destinations = new Map([
  ['batakonline', 'batak'], ['tavlaonline', 'tavla'], ['pistionline', 'pisti'],
  ['hexforge', 'hexforge'], ['pisyedilionline', 'pisyedili'],
  ['ellibironline', 'ellibir'], ['11-metre', '11metre'],
]);

export function legacyTarget(url) {
  if (!['umitcagdas.com', 'www.umitcagdas.com'].includes(url.hostname)) return null;
  const match = url.pathname.match(/^\/([a-z0-9-]+)(?:\/(?:index\.html)?)?$/);
  const site = match && destinations.get(match[1]);
  return site ? 'https://' + site + '.umitcagdas.com/' + url.search : null;
}

export default {
  fetch(request) {
    if (request.method === 'GET' || request.method === 'HEAD') {
      const target = legacyTarget(new URL(request.url));
      if (target) return Response.redirect(target, 301);
    }
    return fetch(request);
  }
};
