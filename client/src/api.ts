export type User = { id: string; name: string; email: string };

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(path: string, body?: unknown, method = body ? "POST" : "GET"): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const field = Object.entries(data.fields ?? {})[0];
    throw new ApiError(res.status, field ? `${field[0]}: ${(field[1] as string[])[0]}` : (data.error ?? "Request failed"));
  }
  return data as T;
}
