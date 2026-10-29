export function safeReturnPath(
  value: string | null,
  origin = window.location.origin,
): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\u0000-\u001f]/.test(value)
  )
    return "/dashboard";
  try {
    const url = new URL(value, origin);
    if (
      url.origin !== origin ||
      /^\/(login|register)(\/|$)/i.test(url.pathname)
    )
      return "/dashboard";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/dashboard";
  }
}
export const authLink = (mode: "login" | "register", next: string) =>
  "/" + mode + "?next=" + encodeURIComponent(safeReturnPath(next));
