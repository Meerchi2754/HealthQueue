import { getSessionUser } from "@/utils/getUserWithRole";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({
    loggedIn: user !== null,
    role: user?.role ?? null,
  });
}
