import { SUPERADMIN_COOKIE } from "@/utils/superAdmin";
import { NextResponse } from "next/server";

export async function POST() {
  const res = NextResponse.json({ message: "Logout successful" });
  res.cookies.delete(SUPERADMIN_COOKIE);
  return res;
}
