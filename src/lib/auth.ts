/**
 * Centralized authentication utility for token management
 * Handles all auth token operations across the app
 */

/**
 * Get the current authentication token from localStorage
 * Token is stored with key: `${user_phone}_token`
 */
export function getAuthToken(): string {
  if (typeof window === 'undefined') {
    return '';
  }

  const userPhone = localStorage.getItem('user_phone');
  if (!userPhone) {
    return '';
  }

  const token = localStorage.getItem(`${userPhone}_token`);
  return token || '';
}

/**
 * Get the Authorization header value
 * Useful for fetch requests and other API calls
 */
export function getAuthorizationHeader(): string {
  const token = getAuthToken();
  return token ? `${token}` : '';
}

/**
 * Store user credentials after successful login
 * Called after OTP validation
 */
export function setAuthCredentials(phoneNumber: string, token: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem('user_phone', phoneNumber);
  localStorage.setItem(`${phoneNumber}_token`, token);
}

/**
 * Clear all authentication data
 * Called during logout
 */
export function clearAuthCredentials(): void {
  if (typeof window === 'undefined') {
    return;
  }

  const userPhone = localStorage.getItem('user_phone');
  if (userPhone) {
    localStorage.removeItem(`${userPhone}_token`);
  }
  localStorage.removeItem('user_phone');
  localStorage.removeItem('user_role_id');
  localStorage.removeItem('app_user_id');
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return !!getAuthToken();
}

export function getUserRoleId(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return localStorage.getItem('user_role_id');
}

export function getAppUserId(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return localStorage.getItem('app_user_id');
}

export function isFullyAuthenticated(): boolean {
  return !!getAuthToken() && !!getUserRoleId() && !!getAppUserId();
}

/**
 * Get the current user's phone number
 */
export function getUserPhone(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return localStorage.getItem('user_phone');
}
