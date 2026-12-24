import { BookingSearchParams } from "@/types";
import { getDoctorName } from "@/services/users/getDoctorName";
import { getUserName } from "@/services/users/getUserName";
import { withBooking } from "@/utils/bookingLink";
import { getUserWithRole } from "@/utils/getUserWithRole";
import BookingComponent from "@/component/booking";
import { privatePage } from "@/utils/seo";
import { redirect } from "next/navigation";

export const metadata = privatePage("Confirm your appointment");

export default async function Booking({
  searchParams,
}: {
  searchParams: Promise<BookingSearchParams>;
}) {
  const { doctorId, slot, date } = await searchParams;
  const user = await getUserWithRole("PATIENT");
  if (!user) {
    const chosen = new URLSearchParams({
      doctorId: doctorId ?? "",
      slot: slot ?? "",
      date: date ?? "",
    });
    redirect(withBooking("/login", chosen) ?? "/login");
  }

  const id = Number(doctorId);
  // Incomplete or edited link: start again from the list of times
  if (!Number.isInteger(id) || id < 1 || !slot || !date) {
    redirect("/appointment");
  }

  const [patientName, doctor] = await Promise.all([
    getUserName(user.id),
    getDoctorName(id),
  ]);
  if (!doctor.name) redirect("/appointment");

  return (
    <BookingComponent
      doctorId={id}
      slot={slot}
      appDate={date}
      doctorName={doctor.name}
      speciality={doctor.speciality}
      fees={doctor.fees}
      username={patientName}
    />
  );
}
