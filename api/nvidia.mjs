// Same-origin relay for NVIDIA NIM. integrate.api.nvidia.com sends no CORS headers,
// so a browser cannot call it directly. The visitor's key is forwarded, never stored or logged.
const UPSTREAM = "https://integrate.api.nvidia.com/v1/";
const ROUTES = { "chat/completions": "POST", models: "GET" };
const MAX_BODY = 1_000_000;

const fail = (status, message) =>
  Response.json({ error: { message } }, { status, headers: { "Cache-Control": "no-store" } });

export async function handle(request, fetchImpl = fetch) {
  const url = new URL(request.url, "http://localhost");
  const path = url.searchParams.get("path") || "";
  if (!Object.hasOwn(ROUTES, path)) return fail(404, "Unknown NVIDIA NIM path.");
  if (request.method !== ROUTES[path]) return fail(405, "Method not allowed.");

  // Only this site's own pages may use the relay.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail(403, "Cross-site requests are not allowed.");
  const origin = request.headers.get("origin");
  if (origin) {
    let host = "";
    try { host = new URL(origin).host; } catch {}
    if (host !== (request.headers.get("host") || url.host)) return fail(403, "Cross-site requests are not allowed.");
  }

  const auth = request.headers.get("authorization") || "";
  if (!/^Bearer nvapi-[\w-]+$/.test(auth)) return fail(401, "An NVIDIA API key (nvapi-…) is required.");

  let body;
  if (request.method === "POST") {
    body = await request.text();
    if (body.length > MAX_BODY) return fail(413, "The request is too large.");
  }

  let upstream;
  try {
    upstream = await fetchImpl(UPSTREAM + path, {
      method: request.method,
      headers: { Authorization: auth, ...(body ? { "Content-Type": "application/json" } : {}) },
      body,
      signal: request.signal,
    });
  } catch {
    return fail(502, "Could not reach NVIDIA NIM.");
  }
  // Pass the body through unread, so streamed replies stay streamed.
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") || "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export const GET = (request) => handle(request);
export const POST = (request) => handle(request);
