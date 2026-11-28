import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/**
 * Every synced record of every collection. The server only stores the latest version
 * (last-write-wins on updatedAt); `seq` grows on each write so clients pull what changed.
 */
export const records = sqliteTable(
  'records',
  {
    collection: text('collection').notNull(),
    id: text('id').notNull(),
    updatedAt: text('updated_at').notNull(),
    seq: integer('seq').notNull(),
    /** The full record, as JSON. */
    data: text('data').notNull(),
  },
  (table) => [primaryKey({ columns: [table.collection, table.id] }), index('records_seq_idx').on(table.seq)],
);

export type RecordRow = typeof records.$inferSelect;

/** Server-only settings, never synced (e.g. the secret calendar address). */
export const serverSettings = sqliteTable('server_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
