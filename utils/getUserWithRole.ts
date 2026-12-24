import { verifyToken } from "@/lib/jwt";
import { Role } from "@/prisma/generated/prisma/enums";
import { cookies } from "next/headers";

/** Returns the logged-in user, or null if the login is missing or expired. */
export async function getSessionUser() {
  const token = (await cookies()).get("token")?.value;
  if (!token) {
    return null;
  }
  try {
    return verifyToken(token);
  } catch {
    // Expired or invalid token
    return null;
  }
}

/** Returns the logged-in user if they have one of these roles, otherwise null. */
export async function getUserWithRole(...roles: Role[]) {
  const user = await getSessionUser();
  return user && roles.some((role) => role === user.role) ? user : null;
}
