import { parseGoogleMapsShare } from "./parseGoogleMapsShare";

export interface Place {
  id: string;
  name: string;
  url: string;
  lat?: number;
  lng?: number;
  savedAt: number;
}

export type ResolveResult =
  | { ok: true; place: Place }
  | { ok: false; reason: "list" | "unsupported" };

/**
 * STUB resolver. Extracts what it can from the URL itself (name and coordinates
 * from /maps/place/<name>/@lat,lng). Short links (maps.app.goo.gl) can't be
 * followed from the browser (CORS), so they get a placeholder name until a
 * server-side resolver (Supabase Edge Function + Places API) replaces this.
 */
export async function resolvePlace(sharedText: string): Promise<ResolveResult> {
  const parsed = parseGoogleMapsShare(sharedText);
  if (parsed.type !== "place") return { ok: false, reason: parsed.type };

  const url = new URL(parsed.url);
  let name = "Saved place";
  let lat: number | undefined;
  let lng: number | undefined;

  const nameMatch = url.pathname.match(/\/maps\/place\/([^/]+)/);
  if (nameMatch) {
    name = decodeURIComponent(nameMatch[1]).replace(/\+/g, " ");
  }
  const coords = url.pathname.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (coords) {
    lat = Number(coords[1]);
    lng = Number(coords[2]);
  }

  return {
    ok: true,
    place: { id: crypto.randomUUID(), name, url: parsed.url, lat, lng, savedAt: Date.now() },
  };
}
