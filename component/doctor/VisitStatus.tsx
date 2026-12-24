import { AppointmentStatus } from "@/prisma/generated/prisma/enums";

export default function VisitStatus({ status }: { status: AppointmentStatus }) {
  const confirmed = status === "CONFIRMED";
  return (
    <span
      className={`w-fit rounded-full px-3 py-1 text-sm font-medium ${
        confirmed
          ? "bg-green-100 text-green-800"
          : "bg-amber-100 text-amber-900"
      }`}
    >
      {confirmed ? "Confirmed" : "Awaiting confirmation"}
    </span>
  );
}
