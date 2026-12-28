/** Hash SHA-256 (hex) dari password. Nilai ini ikut masuk ke bundle client. */
export const passwordHash = (process.env.NEXT_PUBLIC_APP_LOCK_PASSWORD_HASH ?? "")
  .trim()
  .toLowerCase();

export const isPasswordConfigured = /^[0-9a-f]{64}$/.test(passwordHash);

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

/** Melempar error jika Web Crypto tidak tersedia (halaman bukan HTTPS/localhost). */
export async function verifyPassword(input: string): Promise<boolean> {
  return isPasswordConfigured && (await sha256Hex(input)) === passwordHash;
}
