"use server";
import { getSessionUser } from "@/utils/getUserWithRole";
import { redirect } from "next/navigation";

export async function verifyCookie() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
