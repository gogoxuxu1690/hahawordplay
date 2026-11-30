import { describe, expect, it } from 'vitest';
import { isPasswordRecoveryEvent, matchesRecoverySession } from './passwordRecovery';

describe('password recovery session checks', () => {
  const session = { user: { id: 'student-1' } };

  it('accepts only a recovery event that includes a session', () => {
    expect(isPasswordRecoveryEvent('PASSWORD_RECOVERY', session)).toBe(true);
    expect(isPasswordRecoveryEvent('SIGNED_IN', session)).toBe(false);
    expect(isPasswordRecoveryEvent('PASSWORD_RECOVERY', null)).toBe(false);
  });

  it('requires the current session to belong to the recovery user', () => {
    expect(matchesRecoverySession('student-1', session)).toBe(true);
    expect(matchesRecoverySession('student-2', session)).toBe(false);
    expect(matchesRecoverySession(null, session)).toBe(false);
    expect(matchesRecoverySession('student-1', null)).toBe(false);
  });
});