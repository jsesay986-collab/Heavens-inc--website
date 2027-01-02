export function isAccountSuspended(
  bannedUntil: string | null | undefined,
  now = Date.now(),
): boolean {
  return Boolean(bannedUntil && Date.parse(bannedUntil) > now);
}
