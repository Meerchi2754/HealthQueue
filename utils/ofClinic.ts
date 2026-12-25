/** Limits appointments to those with this clinic's doctors. */
export const ofClinic = (clinicId: number) => ({
  doctor: { doctorDetails: { clinicId } },
});
