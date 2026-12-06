export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function handle<T>(r: Response): Promise<T> {
  if (!r.ok) {
    let msg = `${r.status} ${r.statusText}`;
    try {
      const body = await r.json();
      if (body?.detail) msg = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
    } catch {
      /* not JSON */
    }
    throw new ApiError(r.status, msg);
  }
  return (await r.json()) as T;
}

export const BACKEND_DOWN = "Cannot reach the Evidex backend. Check that the evidex.bat window is still open "
  + "(it shows why it stopped), then start it again.";

/** fetch, with a readable message instead of the browser's "Failed to fetch" when the server is down. */
async function call(path: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(path, init);
  } catch {
    throw new ApiError(0, BACKEND_DOWN);
  }
}

export async function getJSON<T>(path: string): Promise<T> {
  return handle<T>(await call(path, { headers: { Accept: "application/json" } }));
}

export async function sendJSON<T>(path: string, method: "POST" | "PUT" | "DELETE", body?: unknown): Promise<T> {
  return handle<T>(
    await call(path, {
      method,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );
}
