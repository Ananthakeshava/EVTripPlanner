// ✅ Use the Web Crypto API (Edge-compatible)
const encoder = new TextEncoder();
const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key";

// Convert secret key to CryptoKey
async function getKey() {
  return await crypto.subtle.importKey(
    "raw",
    encoder.encode(JWT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

// 🔐 Create JWT (Edge compatible)
export async function createTokenEdge(payload: { userId: string; email: string }) {
  const header = { alg: "HS256", typ: "JWT" };

  const now = Math.floor(Date.now() / 1000);
  const exp = now + 7 * 24 * 60 * 60; // 7 days

  const tokenPayload = { ...payload, iat: now, exp };

  const headerEncoded = btoa(JSON.stringify(header))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const payloadEncoded = btoa(JSON.stringify(tokenPayload))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const message = `${headerEncoded}.${payloadEncoded}`;

  const key = await getKey();
  const signatureBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  const signature = btoa(String.fromCharCode(...new Uint8Array(signatureBuffer)))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `${message}.${signature}`;
}

// 🔍 Verify JWT (Edge compatible)
export async function verifyTokenEdge(token: string) {
  try {
    const [headerEncoded, payloadEncoded, signatureEncoded] = token.split(".");
    if (!headerEncoded || !payloadEncoded || !signatureEncoded) return null;

    const message = `${headerEncoded}.${payloadEncoded}`;

    const key = await getKey();

    const signature = Uint8Array.from(atob(signatureEncoded.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));

    const isValid = await crypto.subtle.verify("HMAC", key, signature, encoder.encode(message));
    if (!isValid) return null;

    const payloadJson = atob(payloadEncoded.replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(payloadJson);

    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;

    return payload as { userId: string; email: string };
  } catch {
    return null;
  }
}