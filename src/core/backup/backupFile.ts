import { z } from "zod";
import { passwordHash } from "@/core/auth/password";
import {
  decryptJson,
  deriveKey,
  encryptJson,
  isDecryptError,
  PBKDF2_ITERATIONS,
  randomBytes,
} from "@/core/crypto/cipher";
import { backupDataSchema, type BackupData } from "@/types/backup";

/**
 * Kunci file diturunkan dari NEXT_PUBLIC_APP_LOCK_PASSWORD_HASH. Nilai itu ada
 * di bundle client, jadi siapa pun yang punya file dan bisa membuka situs ini
 * dapat mendekripsinya. Kunci vault sengaja tidak pernah ditulis ke file.
 */
const BACKUP_CONTEXT = "backup:1";

const bytesSchema = z
  .base64()
  .transform((text) =>
    Uint8Array.from(atob(text), (char) => char.charCodeAt(0)),
  );

const backupFileSchema = z.object({
  app: z.literal("task-kill-for-me"),
  version: z.literal(1),
  salt: bytesSchema,
  iv: bytesSchema,
  ciphertext: bytesSchema,
});

/** Pesannya aman ditampilkan ke pengguna. */
export class BackupFileError extends Error {}

export async function encryptBackup(data: BackupData): Promise<string> {
  const salt = randomBytes(16);
  const key = await deriveKey(passwordHash, salt, PBKDF2_ITERATIONS);
  const { iv, ciphertext } = await encryptJson(key, data, BACKUP_CONTEXT);
  const file: z.input<typeof backupFileSchema> = {
    app: "task-kill-for-me",
    version: 1,
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(ciphertext)),
  };
  return JSON.stringify(file);
}

export async function decryptBackup(text: string): Promise<BackupData> {
  const file = backupFileSchema.safeParse(parseJson(text));
  if (!file.success) {
    throw new BackupFileError("File ini bukan cadangan Task Kill For Me.");
  }
  const { salt, iv, ciphertext } = file.data;
  const key = await deriveKey(passwordHash, salt, PBKDF2_ITERATIONS);
  try {
    return backupDataSchema.parse(
      await decryptJson(
        key,
        { iv, ciphertext: ciphertext.buffer },
        BACKUP_CONTEXT,
      ),
    );
  } catch (error) {
    if (isDecryptError(error)) {
      throw new BackupFileError(
        "Cadangan tidak bisa dibuka. File rusak, atau dibuat saat password aplikasi masih berbeda.",
      );
    }
    throw error;
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
