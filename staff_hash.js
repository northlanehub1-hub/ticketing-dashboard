// Hash a staff PIN in the founder's browser BEFORE it is sent to the admin Edge
// Function — the plaintext PIN never leaves this page. Produces exactly the format
// the devices verify offline (gate_pwa/auth.js + sell_pwa/auth.js): PBKDF2-HMAC-
// SHA256, 100000 iterations, hex salt, 32-byte (256-bit) hex hash.
export async function hashPin(pin) {
  const saltB = new Uint8Array(16);
  crypto.getRandomValues(saltB);
  const salt = [...saltB].map((b) => b.toString(16).padStart(2, "0")).join("");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: saltB, iterations: 100000, hash: "SHA-256" }, key, 256);
  const pass_hash = [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return { pass_hash, salt, iterations: 100000 };
}
