export type AuthSignInState = {
  email_confirmed_at?: string | null;
  last_sign_in_at?: string | null;
};

export function isConfirmedSignedInUser<T extends AuthSignInState>(
  user: T,
): user is T & { email_confirmed_at: string; last_sign_in_at: string } {
  return Boolean(user.email_confirmed_at && user.last_sign_in_at);
}
