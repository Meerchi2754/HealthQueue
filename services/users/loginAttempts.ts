import prisma from "@/lib/prisma";

export const LOCK_MINUTES = 15;

// The first limit stops ordinary guessing. The wider ones stop someone who
// switches address or tries many accounts, while leaving room for shared networks
const MAX_PER_EMAIL_AND_IP = 5;
const MAX_PER_EMAIL = 20;
const MAX_PER_IP = 50;

/**
 * Counts this attempt before the password is checked, so many requests sent at
 * once cannot slip past the limit. Returns false if there were too many.
 */
export async function startLoginAttempt(email: string, ip: string) {
  const attempt = await prisma.loginAttempt.create({ data: { email, ip } });
  const createdAt = { gt: new Date(Date.now() - LOCK_MINUTES * 60 * 1000) };

  const [forBoth, forEmail, forIp] = await Promise.all([
    prisma.loginAttempt.count({ where: { email, ip, createdAt } }),
    prisma.loginAttempt.count({ where: { email, createdAt } }),
    prisma.loginAttempt.count({ where: { ip, createdAt } }),
  ]);
  const allowed =
    forBoth <= MAX_PER_EMAIL_AND_IP &&
    forEmail <= MAX_PER_EMAIL &&
    forIp <= MAX_PER_IP;

  // Blocked attempts are not kept, so the lock always ends on time
  if (!allowed) {
    await prisma.loginAttempt.deleteMany({ where: { id: attempt.id } });
  }
  return allowed;
}

/** Forgets failed attempts after a successful login, and any old ones. */
export async function clearLoginAttempts(email: string, ip: string) {
  await prisma.loginAttempt.deleteMany({
    where: {
      OR: [
        { email, ip },
        { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      ],
    },
  });
}
