const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : "/" + path;
  return BASE_PATH && !normalized.startsWith(BASE_PATH + "/") && normalized !== BASE_PATH
    ? BASE_PATH + normalized
    : normalized;
}

export function absolutePublicUrl(path: string): string {
  if (typeof window === "undefined") return withBasePath(path);
  return new URL(withBasePath(path), window.location.origin).toString();
}
