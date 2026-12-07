/**
 * Vercel Routing Middleware: HTTP Basic Auth in front of the whole lab site (it shows real Mercialys data).
 * Credentials come from the Vercel project's environment variables BASIC_AUTH_USER and BASIC_AUTH_PASSWORD;
 * they are never written in this repository. If either is missing, the site stays closed (503): it fails closed.
 */
export const config = {
  // Every path, assets included.
  matcher: "/:path*",
};

/** Compares two strings in constant time for equal lengths. */
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default function middleware(request) {
  const user = process.env.BASIC_AUTH_USER;
  const password = process.env.BASIC_AUTH_PASSWORD;
  if (!user || !password) {
    return new Response("Access is not configured.", { status: 503 });
  }

  const header = request.headers.get("authorization") ?? "";
  const [scheme, encoded] = header.split(" ");
  if (scheme === "Basic" && encoded) {
    let decoded = "";
    try {
      decoded = atob(encoded);
    } catch {
      decoded = "";
    }
    const separator = decoded.indexOf(":");
    if (
      separator !== -1 &&
      safeEqual(decoded.slice(0, separator), user) &&
      safeEqual(decoded.slice(separator + 1), password)
    ) {
      // Authenticated: let the request through to the static site.
      return undefined;
    }
  }

  return new Response("Authentication required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Radar lab", charset="UTF-8"' },
  });
}
