/** The free level. The browser and the server must use the same one. */
export const BOT_CHECK_LEVEL = "basic" as const;

/**
 * Routes that call blockBots. A route that is missing here rejects everyone.
 * Never add the payment webhook: Razorpay's server is not a browser.
 */
export const BOT_PROTECTED_ROUTES = [
  "/api/register",
  "/api/login",
  "/api/createCashAppointment",
  "/api/payment/create-order",
  "/api/superadmin/login",
];
