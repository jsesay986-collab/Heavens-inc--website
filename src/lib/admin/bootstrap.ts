export function isConfiguredBootstrapAdmin(email: string | null | undefined): boolean {
  const configuredEmail = process.env.HEAVENS_ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(configuredEmail && email?.trim().toLowerCase() === configuredEmail);
}
