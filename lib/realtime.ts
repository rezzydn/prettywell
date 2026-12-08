import { createRealtime, rawSql } from "@neon/realtime/server";
import { neonEnv, postgresDatabaseName } from "@/lib/env";

export type InventoryTickRow = {
  id: number;
  count: number;
  note: string;
  updated_at: string;
};

export const realtime = createRealtime({
  secret: neonEnv.realtime.secret,
  db: postgresDatabaseName(),
  debugMode: process.env.NODE_ENV !== "production",
});

export function inventoryTickQuery() {
  return rawSql<InventoryTickRow>(
    `SELECT id, count, note, updated_at FROM inventory_ticks WHERE id = $1`,
    [1],
  );
}
