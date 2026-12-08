/**
 * Site images live in the public_read Neon Object Storage bucket `assets` (declared in
 * neon.ts, uploaded by `npm run assets:upload`). The database and code store bucket keys
 * mirroring public/images, e.g. "products/ceramon.jpeg".
 *
 * NEXT_PUBLIC_ASSETS_URL is the bucket's public base: `${AWS_ENDPOINT_URL_S3}/assets`
 * (or a CDN in front of it). When it is unset, keys resolve to the local copy under
 * /public/images, so the app still renders without storage.
 */
const base = process.env.NEXT_PUBLIC_ASSETS_URL?.replace(/\/+$/, "");

export function assetUrl(key: string): string {
  if (!key || /^(https?:)?\/\//.test(key) || key.startsWith("/")) return key;
  return base ? `${base}/${key}` : `/images/${key}`;
}
