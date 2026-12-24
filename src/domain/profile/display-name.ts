/** The name shown for a user: their own name, else the local part of their email. */
export function resolveDisplayName(user: {
  name: string | null;
  email: string | null;
}) {
  const trimmedName = user.name?.trim();

  if (trimmedName) {
    return trimmedName;
  }

  const emailPrefix = user.email?.split('@')[0]?.trim();
  return emailPrefix || 'User';
}
