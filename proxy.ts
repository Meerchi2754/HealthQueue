import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { withBooking } from "@/utils/bookingLink";


export function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  if (!token) {
    // Only booking links have a chosen time to come back to
    const login = withBooking("/login", request.nextUrl.searchParams);
    return NextResponse.redirect(new URL(login ?? "/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/appointment/booking/:path*", "/history", "/profile", "/home", "/doctorList", "/doctor/:path*"],
};
