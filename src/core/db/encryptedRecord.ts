import {
  decryptJson,
  encryptJson,
  type EncryptedPayload,
} from "@/core/crypto/cipher";
import type { SyncMetadata } from "@/types/sync";

/**
 * Bentuk record di IndexedDB. Hanya id dan metadata sync yang terbaca; semua
 * field lain ada di dalam `payload`.
 */
export interface EncryptedRecord extends SyncMetadata {
  id: string;
  payload: EncryptedPayload;
}

export type Entity = SyncMetadata & { id: string };

const contextOf = (tableName: string, id: string) => `${tableName}:${id}`;

export async function encryptEntity(
  key: CryptoKey,
  tableName: string,
  entity: Entity,
): Promise<EncryptedRecord> {
  const { id, updatedAt, deletedAt, syncStatus, ...content } = entity;
  const payload = await encryptJson(key, content, contextOf(tableName, id));
  return { id, updatedAt, deletedAt, syncStatus, payload };
}

/** Hasilnya belum divalidasi; pemanggil memeriksanya dengan schema. */
export async function decryptEntity(
  key: CryptoKey,
  tableName: string,
  { payload, ...metadata }: EncryptedRecord,
): Promise<unknown> {
  const content = await decryptJson(
    key,
    payload,
    contextOf(tableName, metadata.id),
  );
  return { ...(content as object), ...metadata };
}
