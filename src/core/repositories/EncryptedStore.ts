import Dexie, { type EntityTable } from "dexie";
import type { ZodType } from "zod";
import { requireDataKey } from "@/core/crypto/vault";
import {
  decryptEntity,
  encryptEntity,
  type EncryptedRecord,
  type Entity,
} from "@/core/db/encryptedRecord";

/** CRUD terenkripsi untuk satu tabel. Melempar error saat aplikasi terkunci. */
export class EncryptedStore<T extends Entity> {
  constructor(
    private readonly table: EntityTable<EncryptedRecord, "id">,
    private readonly schema: ZodType<T>,
  ) {}

  /** Semua record yang belum dihapus, tanpa urutan tertentu. */
  async list(): Promise<T[]> {
    const key = requireDataKey();
    const records = await this.table
      .filter((record) => record.deletedAt === null)
      .toArray();
    const entities = Promise.all(
      records.map((record) => this.decrypt(key, record)),
    );
    // Di dalam transaksi, `waitFor` menjaganya tetap terbuka selama dekripsi.
    return Dexie.currentTransaction ? Dexie.waitFor(entities) : entities;
  }

  /** Mengisi id dan metadata sync. */
  async create(
    getContent: (now: number) => Omit<T, keyof Entity>,
  ): Promise<T> {
    const key = requireDataKey();
    const now = Date.now();
    const entity = this.schema.parse({
      ...getContent(now),
      id: crypto.randomUUID(),
      updatedAt: now,
      deletedAt: null,
      syncStatus: "pending",
    });
    await this.table.add(await encryptEntity(key, this.table.name, entity));
    return entity;
  }

  /** Setiap perubahan memperbarui `updatedAt` dan menandai record belum tersinkron. */
  async update(
    id: string,
    getChanges: (current: T, now: number) => Partial<T>,
  ): Promise<T> {
    const key = requireDataKey();
    return this.table.db.transaction("rw", this.table, async () => {
      const record = await this.table.get(id);
      if (!record || record.deletedAt !== null) {
        throw new Error(`Record tidak ditemukan: ${this.table.name}/${id}`);
      }
      // `waitFor`: tanpa ini transaksi IndexedDB tertutup selama menunggu Web Crypto.
      const current = await Dexie.waitFor(this.decrypt(key, record));
      const now = Date.now();
      const next: T = {
        ...current,
        ...getChanges(current, now),
        updatedAt: now,
        syncStatus: "pending",
      };
      await this.table.put(
        await Dexie.waitFor(encryptEntity(key, this.table.name, next)),
      );
      return next;
    });
  }

  /** Soft delete: record tetap tersimpan (terenkripsi) untuk sync. */
  async remove(id: string): Promise<void> {
    await this.update(id, (_, now) => ({ deletedAt: now }) as Partial<T>);
  }

  /**
   * Menggabungkan record dari luar: yang belum ada ditambahkan, yang sudah ada
   * diganti hanya jika versi luar lebih baru, dan yang sudah dihapus dipulihkan.
   * Mengembalikan jumlah record yang ditulis.
   */
  async merge(entities: T[]): Promise<number> {
    const key = requireDataKey();
    return this.table.db.transaction("rw", this.table, async () => {
      const existing = await this.table.bulkGet(entities.map(({ id }) => id));
      const now = Date.now();
      const changed = entities.flatMap((entity, index): T[] => {
        const current = existing[index];
        const isDeleted = current !== undefined && current.deletedAt !== null;
        if (current && !isDeleted && current.updatedAt >= entity.updatedAt) {
          return [];
        }
        return [
          {
            ...entity,
            // Pemulihan harus lebih baru daripada penghapusannya.
            updatedAt: isDeleted ? now : entity.updatedAt,
            syncStatus: "pending",
          },
        ];
      });
      const records = await Dexie.waitFor(
        Promise.all(
          changed.map((entity) => encryptEntity(key, this.table.name, entity)),
        ),
      );
      await this.table.bulkPut(records);
      return records.length;
    });
  }

  private async decrypt(key: CryptoKey, record: EncryptedRecord): Promise<T> {
    return this.schema.parse(
      await decryptEntity(key, this.table.name, record),
    );
  }
}
