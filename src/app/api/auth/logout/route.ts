import { handleRouteError } from "@/lib/api";
import {
  clearedSessionCookie,
  deleteSession,
  readSessionToken,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    await deleteSession(readSessionToken(request));
    return Response.json(
      { ok: true },
      { headers: { "Set-Cookie": clearedSessionCookie() } },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
