import { and, asc, eq, gt, max } from 'drizzle-orm';
import type { AppDatabase } from '../db/database';
import { records, type RecordRow } from '../db/schema';

export function createRecordRepository(db: AppDatabase) {
  return {
    find(collection: string, id: string): Promise<RecordRow | undefined> {
      return db.select().from(records).where(and(eq(records.collection, collection), eq(records.id, id))).get();
    },

    async maxSeq(): Promise<number> {
      return (await db.select({ value: max(records.seq) }).from(records).get())?.value ?? 0;
    },

    async upsert(row: RecordRow): Promise<void> {
      await db
        .insert(records)
        .values(row)
        .onConflictDoUpdate({
          target: [records.collection, records.id],
          set: { updatedAt: row.updatedAt, seq: row.seq, data: row.data },
        })
        .run();
    },

    listByCollection(collection: string): Promise<RecordRow[]> {
      return db.select().from(records).where(eq(records.collection, collection)).all();
    },

    listSince(since: number, limit: number): Promise<RecordRow[]> {
      return db.select().from(records).where(gt(records.seq, since)).orderBy(asc(records.seq)).limit(limit).all();
    },
  };
}

export type RecordRepository = ReturnType<typeof createRecordRepository>;
