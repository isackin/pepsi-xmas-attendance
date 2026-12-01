export function extractSlugFromQrPayload(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  try {
    const url = new URL(value);
    const match = url.pathname.match(/\/e\/([^/]+)\/?$/i);
    if (match?.[1]) return decodeURIComponent(match[1]).toLowerCase();
  } catch {
    // not an absolute URL — fall through
  }

  const pathMatch = value.match(/(?:^|\/)e\/([^/?#]+)/i);
  if (pathMatch?.[1]) {
    return decodeURIComponent(pathMatch[1]).toLowerCase();
  }

  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(value)) {
    return value.toLowerCase();
  }

  return null;
}
