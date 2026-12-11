export interface AuthUser {
  email: string;
  operatorName: string;
  callsign: string;
  role: string;
  authenticatedAt: string;
}

export const DEMO_OPERATOR = {
  email: 'commander@satpinn.aero',
  password: 'SatM1-Orbital!',
  operatorName: 'Flight Director',
  callsign: 'FLT-DIR-01',
  role: 'Lead Reliability Engineer'
} as const;

const SESSION_STORAGE_KEY = 'satpinn_auth_session';

function getStorage(type: 'local' | 'session'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return type === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function isValidAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.email === 'string' &&
    candidate.email.length > 0 &&
    typeof candidate.operatorName === 'string' &&
    typeof candidate.callsign === 'string' &&
    typeof candidate.role === 'string' &&
    typeof candidate.authenticatedAt === 'string'
  );
}

export function getStoredAuthSession(): AuthUser | null {
  for (const storageType of ['local', 'session'] as const) {
    const storage = getStorage(storageType);
    if (!storage) continue;
    try {
      const raw = storage.getItem(SESSION_STORAGE_KEY);
      if (!raw) continue;
      const parsed: unknown = JSON.parse(raw);
      if (isValidAuthUser(parsed)) {
        return parsed;
      }
      storage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      storage.removeItem(SESSION_STORAGE_KEY);
    }
  }
  return null;
}

export function validateCredentials(email: string, password: string): string | null {
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    return 'Please enter your operator email or callsign.';
  }
  if (trimmedEmail.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return 'Please enter a valid operator email address.';
  }
  if (password.length < 4) {
    return 'Access key must be at least 4 characters.';
  }
  return null;
}

function deriveOperatorProfile(identifier: string): Omit<AuthUser, 'authenticatedAt'> {
  const trimmed = identifier.trim();
  if (trimmed.toLowerCase() === DEMO_OPERATOR.email) {
    return {
      email: DEMO_OPERATOR.email,
      operatorName: DEMO_OPERATOR.operatorName,
      callsign: DEMO_OPERATOR.callsign,
      role: DEMO_OPERATOR.role
    };
  }

  const localPart = trimmed.includes('@') ? trimmed.split('@')[0] : trimmed;
  const formattedName = localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ') || 'Mission Operator';

  const initials = formattedName
    .split(' ')
    .map(part => part.charAt(0).toUpperCase())
    .join('')
    .slice(0, 3);

  return {
    email: trimmed,
    operatorName: formattedName,
    callsign: `${initials || 'OPS'}-M1`,
    role: 'Mission Control Operator'
  };
}

export function signInOperator(
  email: string,
  password: string,
  rememberMe = true
): AuthUser {
  const validationError = validateCredentials(email, password);
  if (validationError) {
    throw new Error(validationError);
  }

  const profile = deriveOperatorProfile(email);
  const user: AuthUser = {
    ...profile,
    authenticatedAt: new Date().toISOString()
  };

  signOutOperator();
  const targetStorage = getStorage(rememberMe ? 'local' : 'session');
  if (targetStorage) {
    targetStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
  }

  return user;
}

export function signOutOperator(): void {
  getStorage('local')?.removeItem(SESSION_STORAGE_KEY);
  getStorage('session')?.removeItem(SESSION_STORAGE_KEY);
}
