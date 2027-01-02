export function isMissingStaffManagementSchemaError(
  error: { code?: string; message?: string } | null,
): boolean {
  if (!error || (error.code !== "42P01" && error.code !== "PGRST205")) return false;
  return ["company_staff_members", "company_staff_invitations", "staff_profile_access"]
    .some((table) => error.message?.includes(table));
}
