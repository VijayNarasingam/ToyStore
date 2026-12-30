import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { findSessionUser, SESSION_COOKIE, type SessionUser } from "./auth";

/**
 * Server-side guard for admin pages. Guests go to the login page. Customers
 * are returned so the page can show a 403 message.
 */
export async function getAdminPageUser(): Promise<SessionUser> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const user = await findSessionUser(token);
  if (!user) {
    redirect("/login?next=/admin");
  }
  return user;
}

export function isOwner(user: SessionUser): boolean {
  return user.role === "owner";
}
