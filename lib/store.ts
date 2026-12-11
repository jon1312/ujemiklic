// Shranjevanje zapisov (rezervacije, povpraševanja, zgrešeni klici) v zasebni Vercel Blob.
import { put, list, get } from "@vercel/blob";

export type Kind = "booking" | "lead" | "missed";

export function storeConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function saveRecord(kind: Kind, data: Record<string, unknown>): Promise<boolean> {
  const record = { ...data, kind, createdAt: new Date().toISOString() };
  if (!storeConfigured()) {
    console.log(`[store] Blob ni nastavljen; zapis (${kind}) samo v dnevniku:`, JSON.stringify(record));
    return false;
  }
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  try {
    await put(`records/${kind}/${id}.json`, JSON.stringify(record), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
    });
    return true;
  } catch (e) {
    console.error("[store] napaka pri shranjevanju", e, JSON.stringify(record));
    return false;
  }
}

export async function listRecords(kind: Kind, limit = 200): Promise<Record<string, unknown>[]> {
  if (!storeConfigured()) return [];
  const { blobs } = await list({ prefix: `records/${kind}/`, limit: 1000 });
  const newest = blobs.sort((a, b) => b.pathname.localeCompare(a.pathname)).slice(0, limit);
  const out = await Promise.all(
    newest.map(async (bl) => {
      try {
        const r = await get(bl.pathname, { access: "private" });
        if (!r || r.statusCode !== 200) return null;
        return JSON.parse(await new Response(r.stream).text()) as Record<string, unknown>;
      } catch {
        return null;
      }
    }),
  );
  return out.filter((x): x is Record<string, unknown> => x !== null);
}
