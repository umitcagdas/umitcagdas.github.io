const origins = new Map([
  ["batak.umitcagdas.com", "batak"],
  ["pisyedili.umitcagdas.com", "pisyedili"],
  ["hexforge.umitcagdas.com", "hexforge"],
]);

// Cloudflare requires a trailing wildcard for campaigns with query strings.
// Never change requests outside the small, explicit static page allowlist.
export function assetFor(request) {
  if (!["GET","HEAD"].includes(request.method) || request.headers.has("Upgrade")) return null;
  const { hostname, protocol, pathname } = new URL(request.url);
  const game = origins.get(hostname);
  if (!game || protocol !== "https:") return null;
  if (pathname === "/" || pathname === "/index.html") return "/" + game + "/index.html";
  if (game !== "hexforge" && pathname === "/assets/i18n-home.js") return "/" + game + pathname;
  if (game === "pisyedili") {
    if (pathname === "/.well-known/assetlinks.json") return "/pisyedili/assetlinks.json";
    if (pathname === "/updates/" || pathname === "/updates/index.html") return "/pisyedili/updates/index.html";
    if (pathname === "/assets/i18n-updates.js") return "/pisyedili" + pathname;
  }
  return null;
}

export default {
  async fetch(request, env, context) {
    const url = new URL(request.url);
    if (url.hostname === "hexforge.umitcagdas.com" && ["/indir","/indir/"].includes(url.pathname) &&
        ["GET","HEAD"].includes(request.method) && !request.headers.has("Upgrade")) {
      return Response.redirect("https://apps.apple.com/app/id6838192741", 302);
    }
    const file = assetFor(request);
    if (!file) return fetch(request);
    context.passThroughOnException();
    const target = new URL(file, request.url);
    const result = await env.ASSETS.fetch(new Request(target, {method:request.method}));
    if (!result.ok) return fetch(request);
    const headers = new Headers(result.headers);
    headers.set("X-Content-Type-Options","nosniff");
    headers.set("Cache-Control","public, max-age=0, must-revalidate");
    return new Response(result.body, { status: result.status, headers });
  }
};
