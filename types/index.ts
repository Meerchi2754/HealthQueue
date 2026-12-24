import {
  Gender,
  PaymentMethod,
  AppointmentStatus,
  CancelledBy,
  PaymentStatus,
} from "@/prisma/generated/prisma/enums";
export interface JwtPayload {
  id: number;
  email: string;
  role: string;
}

export interface Slot {
  doctorId: number;
  speciality: string;
  startTime: number;
  endTime: number;
}

export interface BookingSearchParams {
  doctorId?: string;
  slot?: string;
  date?: string;
}

export type Props = {
  doctorId: number;
  slot: string;
  appDate: string;
  doctorName: string;
  speciality: string | null;
  fees: number | null;
  username?: string | null;
};

export type Appointment = {
  doctorId: number;
  patientId: number;
  patientName: string;
  doctorName: string;
  slotTime: string;
  paymentMethod: string;
  date: string;
  status: string;
  paymentStatus: string;
  doctor: {
    name: string;
  };
};

export type SubHeroProps = {
  title: string;
  subheading: string;
};

export type ClinicAppointment = {
  id: number;
  doctorId: number;
  patientName: string;
  gender: Gender;
  paymentMethod: PaymentMethod;
  slotTime: string;
  date: string;
  status: AppointmentStatus;
  createdAt: string;
  paymentStatus: PaymentStatus;
  /** In paise */
  cashAmount: number | null;
  cancelledBy: CancelledBy | null;
  refundedAt: string | null;
  patient: {
    phonenumber: string | null;
  };
  payment: {
    /** In paise */
    amount: number;
    /** Read it with readPaymentIds */
    razorpayPaymentId: string | null;
  } | null;
  doctor: {
    name: string;
  };
};

export type Doctor = {
  id: number;
  name: string;
  email: string;
  phonenumber: string | null;
  doctorDetails: {
    doctorId: number;
    speciality: string | null;
    degree: string[];
    fees: number | null;
    startTime: number | null;
    endTime: number | null;
    isAvailable: boolean | null;
    workingDays: number[];
    daysOff: string[];
  } | null;
};
