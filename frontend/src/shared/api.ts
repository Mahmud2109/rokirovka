let csrf = "";

function errorText(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(errorText).join(" ");
  if (value && typeof value === "object")
    return Object.values(value).map(errorText).join(" ");
  return "So‘rovni bajarib bo‘lmadi.";
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...options,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrf,
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({
    detail: "Server bilan aloqa uzildi. Qayta urinib ko‘ring.",
  }));
  if (!response.ok) throw new Error(errorText(data));
  if (data && typeof data.csrf === "string") csrf = data.csrf;
  return data as T;
}

export const post = <T>(path: string, data: unknown = {}) =>
  api<T>(path, { method: "POST", body: JSON.stringify(data) });
