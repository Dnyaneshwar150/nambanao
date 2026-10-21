import { DeleteObjectsCommand, GetObjectCommand, S3Client, S3ServiceException } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { env } from "@repo/env/server";

// The only code that talks to S3. Photo files live in S3_BUCKET under their key.
const s3 = new S3Client({
  region: env.AWS_REGION,
  credentials: { accessKeyId: env.AWS_ACCESS_KEY_ID, secretAccessKey: env.AWS_SECRET_ACCESS_KEY },
});

const UPLOAD_URL_TTL_SECONDS = 5 * 60;

// The public CDN URL of the object at `key` (a Photo or a Logo).
export function publicUrl(key: string): string {
  return `${env.MEDIA_PUBLIC_URL.replace(/\/+$/, "")}/${key}`;
}

// A presigned POST the browser sends one file to. Its policy pins the exact key and Content-Type
// and a 1 B to `maxBytes` size range, so S3 itself refuses anything else; it expires in 5 minutes.
export async function createUploadPost(key: string, contentType: string, maxBytes: number) {
  const { url, fields } = await createPresignedPost(s3, {
    Bucket: env.S3_BUCKET,
    Key: key,
    Conditions: [
      ["eq", "$Content-Type", contentType],
      ["content-length-range", 1, maxBytes],
    ],
    Fields: { "Content-Type": contentType },
    Expires: UPLOAD_URL_TTL_SECONDS,
  });
  return { url, fields };
}

export type StoredObject = { size: number; contentType: string; firstBytes: Uint8Array };

// The stored object's real size, its Content-Type and its first `byteCount` bytes (to check the
// file really is the declared format), or "missing" when nothing is stored at `key`. A ranged
// GetObject rather than HeadObject, since HeadObject can't read content. Without s3:ListBucket, S3
// answers 403 rather than 404 for a missing key, so both count; a misconfigured bucket or key
// therefore also reads as "missing".
export async function inspectObject(key: string, byteCount: number): Promise<StoredObject | "missing"> {
  try {
    const object = await s3.send(
      new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: key, Range: `bytes=0-${byteCount - 1}` }),
    );
    // ContentRange is "bytes 0-11/<total size>".
    const size = Number(object.ContentRange?.split("/")[1] ?? object.ContentLength ?? 0);
    const firstBytes = (await object.Body?.transformToByteArray()) ?? new Uint8Array();
    return { size, contentType: object.ContentType ?? "", firstBytes };
  } catch (error) {
    const status = error instanceof S3ServiceException ? error.$metadata.httpStatusCode : undefined;
    if (status === 404 || status === 403) return "missing";
    throw error;
  }
}

// Deletes the objects at `keys` in one call. Throws when the call fails or S3 reports a key it
// couldn't delete.
export async function deleteObjects(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  const { Errors } = await s3.send(
    new DeleteObjectsCommand({
      Bucket: env.S3_BUCKET,
      Delete: { Objects: keys.map((Key) => ({ Key })), Quiet: true },
    }),
  );
  if (Errors?.length) {
    throw new Error(`S3 couldn't delete ${Errors.map((e) => `${e.Key} (${e.Code})`).join(", ")}`);
  }
}
