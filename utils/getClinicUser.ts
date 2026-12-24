import { getUserWithRole } from "@/utils/getUserWithRole";

/** Returns the logged-in clinic user, or null for anyone else. */
export async function getClinicUser() {
  return getUserWithRole("CLINIC");
}
