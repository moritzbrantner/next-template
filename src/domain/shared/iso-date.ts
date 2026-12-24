export function toIsoString(value: Date | string | null | undefined) {
  if (!value) {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function toRequiredIsoString(value: Date | string) {
  const isoString = toIsoString(value);

  if (!isoString) {
    throw new Error('Expected valid date value.');
  }

  return isoString;
}
