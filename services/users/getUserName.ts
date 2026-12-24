import prisma from "@/lib/prisma";

export async function getUserName(id: number) {
  const user = await prisma.users.findUnique({
    where: { id },
    select: { name: true },
  });
  return user?.name ?? null;
}
