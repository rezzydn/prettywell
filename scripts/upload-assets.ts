/**
 * Uploads every file under public/images to the Neon Object Storage bucket `assets`
 * (public_read, declared in neon.ts), keyed by the path under public/images
 * (e.g. products/ceramon.jpeg). lib/assets.ts resolves those keys to URLs.
 *
 *   npm run assets:upload            # upload new or changed files
 *   npm run assets:upload -- --dry   # list what would be uploaded
 *
 * Unchanged files (same MD5 as the object's ETag) are skipped, so re-running is cheap.
 * Uses the branch storage credentials Neon writes to .env.local (AWS_ACCESS_KEY_ID,
 * AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, AWS_REGION).
 */
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const ROOT = path.join(process.cwd(), "public", "images");
const endpoint = process.env.AWS_ENDPOINT_URL_S3;
const bucket = "assets";
const dryRun = process.argv.includes("--dry");

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((e) => {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) return walk(full);
      return e.name.startsWith(".") ? [] : [full];
    }),
  );
  return files.flat();
}

async function main() {
  if (!dryRun && (!endpoint || !process.env.AWS_ACCESS_KEY_ID)) {
    throw new Error("Missing Neon storage env (AWS_*). Run `neon env pull` to refresh .env.local");
  }

  // Credentials and region come from the standard AWS env vars; Neon needs path-style.
  const s3 = new S3Client({ endpoint, forcePathStyle: true });

  const files = (await walk(ROOT)).sort();
  let uploaded = 0;
  let skipped = 0;

  for (const file of files) {
    const rel = path.relative(ROOT, file).split(path.sep).join("/");
    const key = rel;
    const contentType = CONTENT_TYPES[path.extname(file).toLowerCase()];
    if (!contentType) {
      console.warn(`skip (unknown type)  ${rel}`);
      continue;
    }
    const body = await readFile(file);
    const md5 = createHash("md5").update(body).digest("hex");

    if (dryRun) {
      console.log(`would upload  ${key}  (${(body.length / 1024).toFixed(0)} KB)`);
      continue;
    }

    try {
      const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
      if (head.ETag?.replaceAll('"', "") === md5) {
        skipped++;
        continue;
      }
    } catch (err) {
      const status = (err as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
      if (status !== 404) throw err;
    }

    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: "public, max-age=604800, stale-while-revalidate=86400",
      }),
    );
    uploaded++;
    console.log(`uploaded  ${key}`);
  }

  console.log(
    dryRun
      ? `${files.length} files under public/images`
      : `done: ${uploaded} uploaded, ${skipped} unchanged → ${endpoint}/${bucket}/`,
  );
  s3.destroy();
}

main().catch((err) => {
  const status = (err as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
  if (status === 401) {
    console.error(
      `Storage rejected the credentials (401) at ${endpoint}. Run \`neon env pull\` to refresh them.`,
    );
  } else if (status === 403) {
    console.error(`Storage denied access (403) to bucket "${bucket}". Is it declared in neon.ts and created on this branch?`);
  } else {
    console.error(err instanceof Error ? `${err.name}: ${err.message}` : err);
  }
  process.exit(1);
});
