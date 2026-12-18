import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ASSETS_BUCKET, neonEnv, UPLOADS_BUCKET } from "@/lib/env";

export const HEALTH_OBJECT_KEY = "health/prettywell.txt";

const s3 = new S3Client({
  region: neonEnv.storage.region,
  endpoint: neonEnv.storage.endpoint,
  credentials: {
    accessKeyId: neonEnv.storage.accessKeyId,
    secretAccessKey: neonEnv.storage.secretAccessKey,
  },
  forcePathStyle: true,
});

export async function putObject(key: string, body: string, contentType = "text/plain") {
  await s3.send(
    new PutObjectCommand({
      Bucket: UPLOADS_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
}

export async function objectExists(key: string) {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }));
    return true;
  } catch {
    return false;
  }
}

export async function getObjectText(key: string) {
  const res = await s3.send(new GetObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }));
  return (await res.Body?.transformToString()) ?? "";
}

export async function signedGetUrl(key: string, expiresIn = 3600) {
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }), {
    expiresIn,
  });
}

/** Writes a site image to the public `assets` bucket. Keys are unique, so cache forever. */
export async function putAsset(key: string, body: Uint8Array, contentType: string) {
  await s3.send(
    new PutObjectCommand({
      Bucket: ASSETS_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
}

/** Private file (e.g. an applicant's CV) in the `uploads` bucket. Only served through admin routes. */
export async function putPrivateFile(key: string, body: Uint8Array, contentType: string) {
  await s3.send(
    new PutObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key, Body: body, ContentType: contentType, CacheControl: "private, no-store" }),
  );
}

/** Streams a private file; null when it doesn't exist. */
export async function getPrivateFile(key: string) {
  try {
    const res = await s3.send(new GetObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key }));
    if (!res.Body) return null;
    return { body: res.Body.transformToWebStream(), contentType: res.ContentType, length: res.ContentLength };
  } catch {
    return null;
  }
}

export async function deletePrivateFile(key: string) {
  await s3.send(new DeleteObjectCommand({ Bucket: UPLOADS_BUCKET, Key: key })).catch(() => null);
}
