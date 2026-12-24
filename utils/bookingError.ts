import { NextResponse } from "next/server";

/** A booking problem with a message that is safe to show to the patient. */
export class BookingError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

export const SLOT_TAKEN =
  "This time was just booked. Please choose another one.";

export function isUniqueConflict(error: unknown) {
  return (error as { code?: string } | null)?.code === "P2002";
}

export function bookingErrorResponse(error: unknown, fallback: string) {
  if (error instanceof BookingError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  }
  console.error(fallback, error);
  return NextResponse.json({ error: fallback }, { status: 500 });
}
