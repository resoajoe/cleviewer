import path from "node:path";

/** Resolve a URL path inside dist. Returns null for traversal or bad input. */
export function safePath(dist, urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent((urlPath.split("?")[0] ?? "/"));
  } catch {
    return null;
  }
  if (decoded.includes("\0")) return null;
  const relative = decoded === "/" ? "/index.html" : decoded;
  const resolved = path.resolve(dist, "." + relative);
  if (resolved !== dist && !resolved.startsWith(dist + path.sep)) return null;
  return resolved;
}
