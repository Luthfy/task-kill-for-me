export interface EncryptedPayload {
  iv: Uint8Array<ArrayBuffer>;
  ciphertext: ArrayBuffer;
}

export const PBKDF2_ITERATIONS = 600_000;

export const randomBytes = (length: number) =>
  crypto.getRandomValues(new Uint8Array(length));

const encodeText = (text: string) => new TextEncoder().encode(text);

/**
 * AES-256-GCM dengan IV acak per penulisan. `context` ikut diautentikasi, jadi
 * ciphertext yang dipindah ke record lain gagal didekripsi.
 */
export async function encryptBytes(
  key: CryptoKey,
  data: BufferSource,
  context: string,
): Promise<EncryptedPayload> {
  const iv = randomBytes(12);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encodeText(context) },
    key,
    data,
  );
  return { iv, ciphertext };
}

/** Melempar `OperationError` jika kunci salah atau data berubah. */
export function decryptBytes(
  key: CryptoKey,
  { iv, ciphertext }: EncryptedPayload,
  context: string,
): Promise<ArrayBuffer> {
  return crypto.subtle.decrypt(
    { name: "AES-GCM", iv, additionalData: encodeText(context) },
    key,
    ciphertext,
  );
}

/** Kunci salah atau data berubah, bukan kegagalan lain. */
export const isDecryptError = (error: unknown) =>
  error instanceof DOMException && error.name === "OperationError";

export const encryptJson = (key: CryptoKey, value: unknown, context: string) =>
  encryptBytes(key, encodeText(JSON.stringify(value)), context);

export async function decryptJson(
  key: CryptoKey,
  payload: EncryptedPayload,
  context: string,
): Promise<unknown> {
  const bytes = await decryptBytes(key, payload, context);
  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function deriveKey(
  password: string,
  salt: BufferSource,
  iterations: number,
): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    "raw",
    encodeText(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
