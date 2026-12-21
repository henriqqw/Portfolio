/* ============================================================
   caosdev — First-party analytics proxy (Vercel Function)
   Forwards events from src/js/analytics.js to the analytics
   server, adding the secret key server-side. Always answers 202:
   analytics must never surface errors to visitors.
   ============================================================ */

// Set ANALYTICS_ENDPOINT on Vercel to an https:// URL so the key isn't sent in clear text
const ENDPOINT = process.env.ANALYTICS_ENDPOINT || "http://74.234.32.215/api/v1/events";
const TIMEOUT_MS = 3000;
const MAX_BODY_BYTES = 4096;

// Only the fields analytics.js sends, with the shapes it sends them in
function sanitize(body) {
  if (!body || typeof body !== "object") return null;
  const { eventName, visitorId, sessionId, path, metadata } = body;
  if (typeof eventName !== "string" || !/^[a-z_]{1,40}$/.test(eventName)) return null;
  if (typeof visitorId !== "string" || typeof sessionId !== "string") return null;

  const event = {
    eventName,
    visitorId: visitorId.slice(0, 64),
    sessionId: sessionId.slice(0, 64),
    path: typeof path === "string" ? path.slice(0, 200) : "/",
    metadata: metadata && typeof metadata === "object" && !Array.isArray(metadata) ? metadata : {}
  };
  return JSON.stringify(event).length <= MAX_BODY_BYTES ? event : null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const event = sanitize(req.body);
  if (!event || !process.env.ANALYTICS_KEY) return res.status(202).end();

  try {
    await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Analytics-Key": process.env.ANALYTICS_KEY
      },
      body: JSON.stringify(event),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
  } catch {
    // Upstream down or slow: drop the event
  }

  return res.status(202).end();
}
