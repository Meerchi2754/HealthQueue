/** Leaves out doctors who were deactivated, or whose clinic was. */
export const activeDoctor = {
  user: { isActive: true },
  OR: [{ clinicId: null }, { clinic: { isActive: true } }],
};
