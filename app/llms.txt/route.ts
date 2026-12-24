import { CANCEL_HOURS } from "@/utils/cancelRule";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/utils/seo";

export const dynamic = "force-static";

/** A short guide to the site for AI assistants. See https://llmstxt.org */
export function GET() {
  const text = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

${SITE_NAME} is a website where patients book appointments with the doctors of a clinic, and the clinic confirms each visit.

How booking works:

- Choose a doctor, a day and a one-hour time. Times are in India time.
- Bookings open up to two weeks ahead. A patient can have three upcoming appointments at a time.
- Anyone can see the free times. Booking needs a patient account.
- Pay online when booking, or in cash at the clinic. Fees are in Indian rupees and differ by doctor.
- The clinic confirms the visit. Patients see its status in their history.
- Patients can cancel up to ${CANCEL_HOURS} hours before the visit. If they have paid, the clinic refunds them in full.
- A patient can book for someone else by entering that person's name.

This website does not give medical advice and is not for emergencies.

## Pages

- [Home](${SITE_URL}/): What ${SITE_NAME} does and answers to common questions
- [Book an appointment](${SITE_URL}/appointment): Doctors, fees and free times
- [About](${SITE_URL}/about): What it offers patients and clinics

## Optional

- [Sign up](${SITE_URL}/register): Create a patient account
- [Login](${SITE_URL}/login): For patients, doctors and clinics
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
