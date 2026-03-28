const SENSITIVE_KEYS = new Set(['passwordHash', 'refreshTokenHash']);

export function sanitizeAuditValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeAuditValue(item)) as T;
  }

  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).reduce(
      (accumulator, [key, currentValue]) => {
        if (SENSITIVE_KEYS.has(key)) {
          return accumulator;
        }

        accumulator[key] = sanitizeAuditValue(currentValue);
        return accumulator;
      },
      {} as Record<string, unknown>,
    ) as T;
  }

  return value;
}
