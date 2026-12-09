/** Public URL prefix for shipped PNGs (after copying `assets/` into your app). */
export const DEFAULT_ASSET_BASE = "/troupe-assets";

let assetBase = DEFAULT_ASSET_BASE;

/** Override where photo files are served from (CDN, `/public` copy, etc.). */
export function setAssetBase(base: string): void {
  const trimmed = base.trim().replace(/\/$/, "");
  assetBase = trimmed.length > 0 ? trimmed : DEFAULT_ASSET_BASE;
}

export function getAssetBase(): string {
  return assetBase;
}

/** Catalog key for a people PNG — resolve to a browser URL with `resolvePhotoSrc`. */
export function peoplePhoto(filename: string): string {
  return `people/${filename}`;
}

/** Catalog key for an animal PNG — resolve to a browser URL with `resolvePhotoSrc`. */
export function animalPhoto(filename: string): string {
  return `animals/${filename}`;
}

/**
 * Turn a catalog photo key (or absolute URL) into an `<img src>`.
 * Absolute `http(s):` / `data:` / `blob:` values pass through unchanged.
 */
export function resolvePhotoSrc(src: string): string {
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  const path = src.replace(/^\//, "");
  return `${assetBase}/${path}`;
}
