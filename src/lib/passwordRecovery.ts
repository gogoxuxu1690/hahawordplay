export interface RecoverySessionIdentity {
  user: {
    id: string;
  };
}

export function isPasswordRecoveryEvent(event: string, session: RecoverySessionIdentity | null): boolean {
  return event === 'PASSWORD_RECOVERY' && session !== null;
}

export function matchesRecoverySession(
  recoveryUserId: string | null,
  session: RecoverySessionIdentity | null,
): boolean {
  return recoveryUserId !== null && session !== null && recoveryUserId === session.user.id;
}