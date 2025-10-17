const API_BASE = import.meta.env.VITE_API_BASE_URL as string;

function getAuthToken(): string | null {
  return localStorage.getItem("token");
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers({ "Content-Type": "application/json" });
  if (options.headers)
    new Headers(options.headers).forEach((v, k) => headers.set(k, v));
  const token = getAuthToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const contentType = res.headers.get("content-type") || "";
  if (!res.ok) {
    let message = res.statusText || `HTTP ${res.status}`;
    if (contentType.includes("application/json")) {
      try {
        const body = await res.json();
        if (body && typeof body.error === "string") message = body.error;
      } catch {}
    }
    throw new Error(message);
  }
  if (contentType.includes("application/json")) {
    return (await res.json()) as T;
  }
  // ts-expect-error allow non-json for rare cases
  return undefined as T;
}
