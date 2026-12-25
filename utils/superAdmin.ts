import { createToken, verifyToken } from "@/lib/jwt";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

const ROLE = "SUPERADMIN";

/** Not the cookie that patients, doctors and clinics use. */
export const SUPERADMIN_COOKIE = "superadmin_token";

export function createSuperAdminToken(admin: { id: number; email: string }) {
  return createToken({ id: admin.id, email: admin.email, role: ROLE });
}

/**
 * Returns the logged-in superadmin, or null. Paused and deleted
 * accounts lose access at once.
 */
export const getSuperAdmin = cache(async () => {
  const token = (await cookies()).get(SUPERADMIN_COOKIE)?.value;
  if (!token) return null;

  let id: number;
  try {
    const payload = verifyToken(token);
    // Other logins are signed with the same key, and their ids mean other people
    if (payload.role !== ROLE) return null;
    id = payload.id;
  } catch {
    // Expired or invalid token
    return null;
  }
  return prisma.superAdmin.findUnique({
    where: { id, isActive: true },
    select: { id: true, name: true, email: true },
  });
});

/** For pages and their data: sends anyone else to the superadmin login. */
export async function requireSuperAdmin() {
  const admin = await getSuperAdmin();
  if (!admin) redirect("/superadmin/login");
  return admin;
}
