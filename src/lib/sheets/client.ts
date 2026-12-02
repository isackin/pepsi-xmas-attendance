import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { JWT } from "google-auth-library";
import {
  GoogleSpreadsheet,
  type GoogleSpreadsheetWorksheet,
} from "google-spreadsheet";

const SHEETS_SCOPE = ["https://www.googleapis.com/auth/spreadsheets"];
const DOC_TTL_MS = 60_000;

type CachedDoc = {
  promise: Promise<GoogleSpreadsheet>;
  loadedAt: number;
};

let cachedDoc: CachedDoc | null = null;
const ensuredSheets = new Set<string>();

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function loadPrivateKeyFromJsonFile(jsonPath: string): {
  email: string;
  key: string;
} {
  // turbopackIgnore: keep Vercel from tracing the whole repo via dynamic cwd paths
  const absolute = resolve(
    /* turbopackIgnore: true */ process.cwd(),
    jsonPath,
  );
  const raw = JSON.parse(readFileSync(absolute, "utf8")) as {
    client_email: string;
    private_key: string;
  };
  return { email: raw.client_email, key: raw.private_key };
}

function loadPrivateKey(): { email: string; key: string } {
  // Prefer env credentials on Vercel / production (no filesystem JSON).
  const b64 = process.env.GOOGLE_PRIVATE_KEY_B64?.trim();
  if (b64) {
    return {
      email: requireEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL"),
      key: Buffer.from(b64, "base64").toString("utf8"),
    };
  }

  const rawKey = process.env.GOOGLE_PRIVATE_KEY?.trim();
  if (rawKey) {
    return {
      email: requireEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL"),
      key: rawKey.replace(/\\n/g, "\n"),
    };
  }

  const jsonPath = process.env.GOOGLE_SERVICE_ACCOUNT_JSON_PATH?.trim();
  if (jsonPath && process.env.NODE_ENV !== "production") {
    return loadPrivateKeyFromJsonFile(jsonPath);
  }

  throw new Error(
    "Provide GOOGLE_PRIVATE_KEY_B64, GOOGLE_PRIVATE_KEY, or (dev only) GOOGLE_SERVICE_ACCOUNT_JSON_PATH",
  );
}

function sleep(ms: number) {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
}

const SHEETS_TIMEOUT_MS = 12_000;

function withTimeout<T>(operation: () => Promise<T>, ms = SHEETS_TIMEOUT_MS) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Sheets request timed out (network error)"));
    }, ms);

    operation().then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function isRetryableSheetsError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  const cause =
    error instanceof Error && error.cause
      ? String(error.cause)
      : "";
  const text = `${message}\n${cause}`;

  return (
    message.includes("429") ||
    /quota exceeded/i.test(text) ||
    /network error/i.test(text) ||
    /timed out/i.test(text) ||
    /fetch failed/i.test(text) ||
    /ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket hang up/i.test(text) ||
    /undici|other side closed|connect timeout/i.test(text)
  );
}

export async function withSheetsRetry<T>(
  operation: () => Promise<T>,
  attempts = 3,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await withTimeout(operation);
    } catch (error) {
      lastError = error;
      if (!isRetryableSheetsError(error) || attempt === attempts - 1) {
        throw error;
      }
      // Drop cached doc so the next attempt re-auths cleanly.
      cachedDoc = null;
      const delay = 700 * 2 ** attempt + Math.floor(Math.random() * 250);
      await sleep(delay);
    }
  }

  throw lastError;
}

export function invalidateSpreadsheetCache() {
  cachedDoc = null;
  ensuredSheets.clear();
}

async function createSpreadsheet(): Promise<GoogleSpreadsheet> {
  const { email, key } = loadPrivateKey();
  const auth = new JWT({
    email,
    key,
    scopes: SHEETS_SCOPE,
  });

  const doc = new GoogleSpreadsheet(requireEnv("GOOGLE_SHEETS_ID"), auth);
  await withSheetsRetry(() => doc.loadInfo());
  return doc;
}

export async function getSpreadsheet(
  options?: { force?: boolean },
): Promise<GoogleSpreadsheet> {
  // performance.now() is prerender-safe; Date.now() is not under Cache Components.
  const now = performance.now();
  if (
    !options?.force &&
    cachedDoc &&
    now - cachedDoc.loadedAt < DOC_TTL_MS
  ) {
    return cachedDoc.promise;
  }

  const promise = createSpreadsheet().catch((error) => {
    if (cachedDoc?.promise === promise) {
      cachedDoc = null;
    }
    throw error;
  });

  cachedDoc = { promise, loadedAt: now };
  return promise;
}

async function prepareSheet(
  sheet: GoogleSpreadsheetWorksheet,
  title: string,
  headers: readonly string[],
) {
  if (sheet.title !== title) {
    await withSheetsRetry(() => sheet.updateProperties({ title }));
  }

  await withSheetsRetry(() => sheet.loadHeaderRow()).catch(async () => {
    await withSheetsRetry(() => sheet.setHeaderRow([...headers]));
  });

  const existing = sheet.headerValues ?? [];
  const missing = headers.filter((header) => !existing.includes(header));
  if (existing.length === 0 || missing.length > 0) {
    await withSheetsRetry(() => sheet.setHeaderRow([...headers]));
  }
}

/** Runtime path: reuse cached spreadsheet info, skip repeated header repairs. */
export async function getSheet(
  title: string,
  headers: readonly string[],
  fallbackIndex?: number,
): Promise<GoogleSpreadsheetWorksheet> {
  const doc = await getSpreadsheet();
  let sheet =
    doc.sheetsByTitle[title] ??
    (fallbackIndex !== undefined ? doc.sheetsByIndex[fallbackIndex] : undefined);

  if (!sheet) {
    sheet = await withSheetsRetry(() =>
      doc.addSheet({
        title,
        headerValues: [...headers],
      }),
    );
    ensuredSheets.add(title);
    return sheet;
  }

  if (!ensuredSheets.has(title)) {
    await prepareSheet(sheet, title, headers);
    ensuredSheets.add(title);
  }

  return sheet;
}

/** Seed/setup path: always verify title + headers. */
export async function getOrCreateSheet(
  title: string,
  headers: readonly string[],
  fallbackIndex?: number,
): Promise<GoogleSpreadsheetWorksheet> {
  const doc = await getSpreadsheet({ force: true });
  let sheet =
    doc.sheetsByTitle[title] ??
    (fallbackIndex !== undefined ? doc.sheetsByIndex[fallbackIndex] : undefined);

  if (!sheet) {
    sheet = await withSheetsRetry(() =>
      doc.addSheet({
        title,
        headerValues: [...headers],
      }),
    );
    ensuredSheets.add(title);
    return sheet;
  }

  await prepareSheet(sheet, title, headers);
  ensuredSheets.add(title);
  return sheet;
}
