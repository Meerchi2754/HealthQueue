import { getClinic } from "@/services/superadmin/platform";
import { notFound } from "next/navigation";

export type ClinicParams = Promise<{ id: string }>;

/** The clinic in the address, or the "not found" page. */
export async function readClinic(params: ClinicParams) {
  const { id } = await params;
  // Nine digits always fit in the database's id column
  const clinic = /^\d{1,9}$/.test(id) ? await getClinic(Number(id)) : null;
  if (!clinic) notFound();
  return clinic;
}
