export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/** The day an account was made, such as "25 Dec 2026". */
export const joinedText = (date: Date) =>
  date.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** "2026-12" becomes "December 2026". */
export const monthText = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
