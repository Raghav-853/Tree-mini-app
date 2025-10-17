export type AuthUser = { id: string; username: string };

export function saveAuth(token: string, user: AuthUser): void {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function getToken(): string | null {
  return localStorage.getItem("token");
}

export function getUser(): AuthUser | null {
  const s = localStorage.getItem("user");
  return s ? (JSON.parse(s) as AuthUser) : null;
}

export function clearAuth(): void {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
