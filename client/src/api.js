
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function api(path, body, method = body ? "POST" : "GET") {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return undefined;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const field = Object.entries(data.fields ?? {})[0];

    throw new ApiError(
      res.status,
      field
        ? `${field[0]}: ${field[1][0]}`
        : (data.error ?? "Request failed")
    );
  }

  return data;
}
