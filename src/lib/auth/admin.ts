import "server-only";
import { getSessionUserId } from "@/lib/auth/session";
import { getUserById } from "@/lib/features/users/db";

/** The signed-in admin, or null. The role is read from the database each time and no page can change it. */
export async function getAdmin() {
  const userId = await getSessionUserId();
  const user = userId ? await getUserById(userId) : null;
  return user?.role === "admin" ? user : null;
}
