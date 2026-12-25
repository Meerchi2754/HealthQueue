import { verifyToken } from "@/lib/jwt";
import prisma from "@/lib/prisma";
import { Role } from "@/prisma/generated/prisma/enums";
import { JwtPayload } from "@/types";
import { cookies } from "next/headers";
import { cache } from "react";

/** Returns the logged-in user, or null if the login is missing, expired or deactivated. */
export const getSessionUser = cache(async () => {
  const token = (await cookies()).get("token")?.value;
  if (!token) {
    return null;
  }
  let user: JwtPayload;
  try {
    user = verifyToken(token);
  } catch {
    // Expired or invalid token
    return null;
  }
  // Checked each time, so deactivating an account also ends its open logins.
  // The role keeps out superadmin tokens, whose ids are from another table
  const account = await prisma.users.findUnique({
    where: { id: user.id },
    select: { isActive: true, role: true },
  });
  return account?.isActive && account.role === user.role ? user : null;
});

/** Returns the logged-in user if they have one of these roles, otherwise null. */
export async function getUserWithRole(...roles: Role[]) {
  const user = await getSessionUser();
  return user && roles.some((role) => role === user.role) ? user : null;
}
