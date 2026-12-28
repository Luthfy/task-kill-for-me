import { db, type VaultRecord } from "@/core/db";
import { encryptLegacyTasks } from "@/core/db/encryptLegacyTasks";
import { decryptBytes, deriveKey, encryptBytes, randomBytes } from "./cipher";

/**
 * Data dienkripsi dengan kunci acak. Kunci itu disimpan dalam keadaan
 * terenkripsi oleh kunci turunan password, sehingga ganti password tidak perlu
 * mengenkripsi ulang semua data.
 */
const VAULT_ID = "main";
const VAULT_CONTEXT = "vault";
const PBKDF2_ITERATIONS = 600_000;

// Hanya di memori: hilang saat aplikasi terkunci atau halaman dimuat ulang.
let dataKey: CryptoKey | null = null;

export function requireDataKey(): CryptoKey {
  if (!dataKey) throw new Error("Data terkunci");
  return dataKey;
}

export function closeVault(): void {
  dataKey = null;
}

/** `false` jika data yang tersimpan dienkripsi dengan password lain. */
export async function openVault(password: string): Promise<boolean> {
  const vault = (await db.vault.get(VAULT_ID)) ?? (await createVault(password));
  const rawKey = await unwrapKey(vault, password);
  if (!rawKey) return false;
  await activate(rawKey);
  return true;
}

/** Membuka data dengan password lama, lalu menggantinya. `false` jika salah. */
export async function changeVaultPassword(
  oldPassword: string,
  newPassword: string,
): Promise<boolean> {
  const vault = await db.vault.get(VAULT_ID);
  const rawKey = vault && (await unwrapKey(vault, oldPassword));
  if (!rawKey) return false;
  await db.vault.put(await wrapKey(rawKey, newPassword));
  await activate(rawKey);
  return true;
}

async function createVault(password: string): Promise<VaultRecord> {
  const candidate = await wrapKey(randomBytes(32), password);
  // Tab lain bisa membuatnya lebih dulu; kunci yang sudah ada tidak boleh ditimpa.
  return db.transaction("rw", db.vault, async () => {
    const existing = await db.vault.get(VAULT_ID);
    if (existing) return existing;
    await db.vault.add(candidate);
    return candidate;
  });
}

async function wrapKey(
  rawKey: BufferSource,
  password: string,
): Promise<VaultRecord> {
  const salt = randomBytes(16);
  const passwordKey = await deriveKey(password, salt, PBKDF2_ITERATIONS);
  return {
    id: VAULT_ID,
    salt,
    iterations: PBKDF2_ITERATIONS,
    wrappedKey: await encryptBytes(passwordKey, rawKey, VAULT_CONTEXT),
  };
}

async function unwrapKey(
  vault: VaultRecord,
  password: string,
): Promise<ArrayBuffer | null> {
  const passwordKey = await deriveKey(password, vault.salt, vault.iterations);
  try {
    return await decryptBytes(passwordKey, vault.wrappedKey, VAULT_CONTEXT);
  } catch (error) {
    if (error instanceof DOMException && error.name === "OperationError") {
      return null;
    }
    throw error;
  }
}

async function activate(rawKey: ArrayBuffer): Promise<void> {
  const key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
  await encryptLegacyTasks(key);
  dataKey = key;
}
