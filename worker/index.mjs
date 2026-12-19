import { referralEvent } from "./referral-event.mjs";

const OUTBOUND_CLICK_PATHS = new Set([
  "/api/outbound-click",
  // Temporary: pages cached from the Netlify era still post here. Remove once
  // no Netlify-built page can be in a visitor's cache.
  "/.netlify/functions/outbound-click",
]);
const MAX_EVENT_BYTES = 1024;

const NOT_FOUND_PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Page not found | Just Rescues</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:18px/1.5 system-ui,sans-serif;color:#1f2933;background:#fbf8f3;text-align:center}main{padding:24px}a{color:#0f766e}</style>
</head><body><main><h1>Page not found</h1><p>This page may have moved, or the pet it showed has found a home.</p><p><a href="/">Browse adoptable dogs and cats</a></p></main></body></html>
`;

function noContent() {
  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
}

/**
 * Records an anonymous referral click as its own row in D1, with the UTC date
 * the Worker saw it. The browser sends no cookies, user identifiers, full
 * URLs, or search terms, and the row keeps no IP address.
 */
async function recordOutboundClick(request, env, ctx) {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { allow: "POST" } });
  }
  if (Number(request.headers.get("content-length") || 0) > MAX_EVENT_BYTES) return noContent();
  try {
    const body = await request.text();
    if (body.length > MAX_EVENT_BYTES) throw new Error("event body is too large");
    const event = referralEvent(JSON.parse(body));
    const write = env.DB.prepare(
      `INSERT INTO outbound_referrals (id, observed_on, rescue, dog, surface, kind, destination_host)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).bind(crypto.randomUUID(), new Date().toISOString().slice(0, 10), event.rescue, event.dog,
      event.surface, event.kind, event.destination_host).run();
    // Storage is best-effort and must never delay or affect a rescue referral.
    ctx.waitUntil(write.catch(() => {}));
    console.log(JSON.stringify(event));
  } catch {
    // Tracking must never delay or prevent a visitor from opening a rescue link.
  }
  return noContent();
}

/** Resolves a path that is not an exact asset: "/x/" serves "/x/index.html", "/x" redirects to "/x/". */
async function serveDirectory(request, env, url) {
  if (url.pathname.endsWith("/")) {
    const page = await env.ASSETS.fetch(new Request(new URL(`${url.pathname}index.html`, url), request));
    if (page.ok) return page;
  } else {
    const page = await env.ASSETS.fetch(new Request(new URL(`${url.pathname}/index.html`, url), { method: "HEAD" }));
    if (page.ok) return Response.redirect(new URL(`${url.pathname}/${url.search}`, url), 301);
  }
  return new Response(NOT_FOUND_PAGE, { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (OUTBOUND_CLICK_PATHS.has(url.pathname)) return recordOutboundClick(request, env, ctx);
    return serveDirectory(request, env, url);
  },
};
