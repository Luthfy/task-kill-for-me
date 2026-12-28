import type { Task } from "@/types/task";
import { db } from ".";
import { encryptEntity, type EncryptedRecord } from "./encryptedRecord";

type LegacyTask = Omit<Task, "groupId">;

const isLegacy = (record: EncryptedRecord | LegacyTask): record is LegacyTask =>
  !("payload" in record);

/**
 * Mengenkripsi tugas dari versi sebelum enkripsi. Tidak bisa dilakukan di
 * `upgrade()` Dexie karena kuncinya baru ada setelah password dimasukkan.
 */
export async function encryptLegacyTasks(key: CryptoKey): Promise<void> {
  const legacy: LegacyTask[] = [];
  await db.tasks.each((record: EncryptedRecord | LegacyTask) => {
    if (isLegacy(record)) legacy.push(record);
  });
  if (legacy.length === 0) return;

  const encrypted = await Promise.all(
    legacy.map((task) =>
      encryptEntity(key, db.tasks.name, { ...task, groupId: null } as Task),
    ),
  );
  await db.transaction("rw", db.tasks, async () => {
    // Lewati yang sudah diubah tab lain sejak dibaca.
    const current = await db.tasks.bulkGet(encrypted.map(({ id }) => id));
    await db.tasks.bulkPut(
      encrypted.filter((record, index) => {
        const latest = current[index];
        return (
          latest && isLegacy(latest) && latest.updatedAt === record.updatedAt
        );
      }),
    );
  });
}
