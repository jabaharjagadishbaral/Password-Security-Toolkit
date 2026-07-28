/**
 * Computes SHA-1 entirely in the browser via the Web Crypto API.
 * Only the first 5 hex characters of the result ever leave the browser
 * (sent to our backend, which forwards just that prefix to HIBP).
 * The full password and full hash never transit the network.
 */
export async function sha1Hex(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-1", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}
