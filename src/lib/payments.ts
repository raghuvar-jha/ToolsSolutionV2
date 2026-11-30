/**
 * The payment step is a stub until a gateway is connected. The "Pay online (test mode)" option records
 * the order as paid without charging anything, so it is only offered in development or when
 * PAYMENTS_TEST_MODE=1 (e.g. a staging deploy). Cash on delivery is always available.
 */
export const testPaymentsEnabled = () => process.env.NODE_ENV !== "production" || process.env.PAYMENTS_TEST_MODE === "1";
