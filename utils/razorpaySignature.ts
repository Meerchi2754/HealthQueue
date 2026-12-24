import crypto from "crypto";

export function isValidSignature(
  body: string,
  signature: string,
  secret: string,
) {
  const expected = Buffer.from(
    crypto.createHmac("sha256", secret).update(body).digest("hex"),
  );
  const received = Buffer.from(signature);
  return (
    expected.length === received.length &&
    crypto.timingSafeEqual(expected, received)
  );
}
