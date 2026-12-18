export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Resolves a root-relative asset path with the configured GitHub Pages basePath
 * (e.g., `/portfolio/...`) when statically exported, while staying root-relative in local dev.
 */
export function assetUrl(path: string): string {
  if (!path.startsWith("/")) return path;
  if (!BASE_PATH || path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) {
    return path;
  }
  return `${BASE_PATH}${path}`;
}
