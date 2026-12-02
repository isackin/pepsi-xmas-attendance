import { getSheet, withSheetsRetry } from "@/lib/sheets/client";
import { invalidateCache, remember } from "@/lib/sheets/cache";
import { META_HEADERS, type Meta } from "@/lib/sheets/types";

const META_CACHE_KEY = "meta";
const META_TTL_MS = 120_000;

const DEFAULT_META: Meta = {
  eventName: "PCPPI Christmas Party Attendance",
  eventActive: true,
  lastResetAt: "",
};

async function metaSheet() {
  return getSheet("Meta", META_HEADERS);
}

function normalizeMeta(map: Map<string, string>): Meta {
  const rawEventName = map.get("eventName") || DEFAULT_META.eventName;
  const eventName = /xmas|pepsi xmas/i.test(rawEventName)
    ? DEFAULT_META.eventName
    : rawEventName;

  return {
    eventName,
    eventActive: (map.get("eventActive") || "TRUE").toUpperCase() !== "FALSE",
    lastResetAt: map.get("lastResetAt") || "",
  };
}

async function readMetaFresh(): Promise<Meta> {
  const sheet = await metaSheet();
  const rows = await withSheetsRetry(() => sheet.getRows());
  const map = new Map<string, string>();

  for (const row of rows) {
    const key = String(row.get("key") ?? "").trim();
    if (!key) continue;
    map.set(key, String(row.get("value") ?? "").trim());
  }

  return normalizeMeta(map);
}

export function invalidateMetaCache() {
  invalidateCache([META_CACHE_KEY]);
}

export async function getMeta(): Promise<Meta> {
  return remember(META_CACHE_KEY, META_TTL_MS, readMetaFresh);
}

export async function setMeta(partial: Partial<Meta>): Promise<Meta> {
  const current = await getMeta();
  const next: Meta = {
    eventName: partial.eventName ?? current.eventName,
    eventActive: partial.eventActive ?? current.eventActive,
    lastResetAt: partial.lastResetAt ?? current.lastResetAt,
  };

  const sheet = await metaSheet();
  await withSheetsRetry(() => sheet.clearRows());
  await withSheetsRetry(() =>
    sheet.addRows([
      { key: "eventName", value: next.eventName },
      { key: "eventActive", value: next.eventActive ? "TRUE" : "FALSE" },
      { key: "lastResetAt", value: next.lastResetAt },
    ]),
  );

  invalidateMetaCache();
  await remember(META_CACHE_KEY, META_TTL_MS, async () => next);
  return next;
}
