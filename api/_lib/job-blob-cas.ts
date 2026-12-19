export type VersionedBlobRead = {
  statusCode: number;
  stream: ReadableStream<Uint8Array> | null;
  blob: { etag: string };
};

export type JsonSnapshot<T> = { value: T; etag: string };

/** Parse the body and retain the ETag returned with that exact GET response. */
export async function readJsonSnapshot<T extends { id: string }>(
  read: () => Promise<VersionedBlobRead | null>,
  expectedId: string
): Promise<JsonSnapshot<T> | null> {
  const result = await read();
  if (!result || result.statusCode !== 200 || !result.stream || typeof result.blob?.etag !== "string" || !result.blob.etag) {
    return null;
  }
  const value = JSON.parse(await new Response(result.stream).text()) as T;
  if (!value || value.id !== expectedId) return null;
  return { value, etag: result.blob.etag };
}

/** Serialize a value while binding the conditional write to its read snapshot. */
export async function writeJsonSnapshot<T>(
  write: (body: string, etag: string) => Promise<unknown>,
  value: T,
  etag: string
): Promise<void> {
  if (typeof etag !== "string" || !etag) throw new Error("Snapshot ETag wajib tersedia.");
  const body = JSON.stringify(value);
  if (typeof body !== "string") throw new Error("Data job harus dapat diserialisasi sebagai JSON.");
  await write(body, etag);
}
