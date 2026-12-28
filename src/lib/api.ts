export class ApiError extends Error {
  status: number;
  retryAfterSeconds?: number;

  constructor(status: number, message: string, retryAfterSeconds?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function errorResponse(
  message: string,
  status: number,
  headers?: Record<string, string>,
): Response {
  return Response.json({ error: message }, { status, headers });
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "Send a valid JSON body.");
  }
}

/** Turns thrown errors into safe responses. Unknown errors never leak details. */
export function handleRouteError(error: unknown): Response {
  if (error instanceof ApiError) {
    const headers: Record<string, string> = {};
    if (error.retryAfterSeconds !== undefined) {
      headers["Retry-After"] = String(error.retryAfterSeconds);
    }
    return errorResponse(error.message, error.status, headers);
  }

  if (isUniqueViolation(error)) {
    return errorResponse("An account with this email already exists.", 409);
  }

  console.error("API route error:", error);
  return errorResponse("Something went wrong. Please try again.", 500);
}

function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const code = (error as { code?: string }).code;
  return code === "23505";
}
