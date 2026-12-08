import { parseEnv } from "@neon/env";
import config from "../neon";

export const neonEnv = parseEnv(config, [
  "DATABASE_URL",
  "DATABASE_URL_UNPOOLED",
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_ENDPOINT_URL_S3",
  "AWS_REGION",
  "NEON_REALTIME_URL",
  "NEON_REALTIME_SECRET",
]);

export function postgresDatabaseName() {
  const url = neonEnv.postgres.databaseUrl;
  const path = new URL(url).pathname.replace(/^\//, "");
  return decodeURIComponent(path.split("/")[0] || "neondb");
}

export const UPLOADS_BUCKET = "uploads";

/** public_read bucket for site images (see lib/assets.ts). */
export const ASSETS_BUCKET = "assets";
