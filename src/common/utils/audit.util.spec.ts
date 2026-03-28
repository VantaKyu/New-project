import { sanitizeAuditValue } from './audit.util';

describe('sanitizeAuditValue', () => {
  it('removes password and refresh token hashes recursively', () => {
    const result = sanitizeAuditValue({
      firstName: 'Demo',
      passwordHash: 'secret',
      nested: {
        refreshTokenHash: 'secret-2',
        keep: 'value',
      },
    });

    expect(result).toEqual({
      firstName: 'Demo',
      nested: {
        keep: 'value',
      },
    });
  });
});
