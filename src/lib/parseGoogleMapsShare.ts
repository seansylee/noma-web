export type GoogleMapsShare =
  | { type: "place"; url: string }
  | { type: "list"; url: string }
  | { type: "unsupported"; url: string };

const URL_PATTERN = /https?:\/\/\S+/i;
const TRAILING_PUNCTUATION = /[)\]}>,.!?]+$/;

function extractUrl(input: string): string | null {
  const match = input.match(URL_PATTERN);
  if (!match) {
    return null;
  }
  return match[0].replace(TRAILING_PUNCTUATION, "");
}

function isSupportedGoogleMapsUrl(parsed: URL): boolean {
  const host = parsed.hostname.toLowerCase();

  if (host === "maps.app.goo.gl" || host === "maps.google.com") {
    return true;
  }
  if (host === "goo.gl" || host === "google.com" || host === "www.google.com") {
    return parsed.pathname.startsWith("/maps");
  }
  return false;
}

function isShortLink(host: string): boolean {
  return host === "maps.app.goo.gl" || host === "goo.gl";
}

function looksLikePlaceId(value: string | null): boolean {
  return value?.startsWith("place_id:") ?? false;
}

/**
 * Classifies a raw string received from the system share sheet (which may be
 * a bare URL, or free text containing one — e.g. Android's "<name>\n<url>")
 * into a Google Maps share type.
 *
 * Short links (maps.app.goo.gl, goo.gl/maps) are used by Google for both
 * individual places AND saved lists, and are opaque until their redirect is
 * followed. This function does no network access, so short links default to
 * "place" — the primary share journey — and get corrected after redirect
 * resolution in the URL Resolution Service (see docs/share-research.md).
 */
export function parseGoogleMapsShare(sharedText: string): GoogleMapsShare {
  const trimmed = sharedText.trim();
  const url = extractUrl(trimmed) ?? trimmed;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { type: "unsupported", url };
  }

  if (!isSupportedGoogleMapsUrl(parsed)) {
    return { type: "unsupported", url };
  }

  const host = parsed.hostname.toLowerCase();
  if (isShortLink(host)) {
    return { type: "place", url };
  }

  if (parsed.pathname.startsWith("/maps/placelists/list/")) {
    return { type: "list", url };
  }

  const hasPlaceId =
    parsed.searchParams.has("cid") || looksLikePlaceId(parsed.searchParams.get("q"));

  if (parsed.pathname.startsWith("/maps/place/") || hasPlaceId) {
    return { type: "place", url };
  }

  return { type: "unsupported", url };
}
