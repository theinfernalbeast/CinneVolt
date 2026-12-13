import { STORAGE_KEY } from '../constants/launch';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(raw: string): { valid: boolean; email: string; error?: string } {
  const email = raw.trim().toLowerCase();
  if (!email) {
    return { valid: false, email, error: 'Please enter your email address.' };
  }
  if (!EMAIL_REGEX.test(email)) {
    return {
      valid: false,
      email,
      error: 'Enter a valid email address (for example, alex@domain.com).',
    };
  }
  return { valid: true, email };
}

export function getSavedWaitlistEmail(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveWaitlistEmail(email: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, email);
  } catch {
    // Ignore storage quota / privacy restrictions
  }
}

export function clearWaitlistEmail(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Fires a non-blocking Netlify Forms POST when deployed on Netlify.
 * Silently no-ops in local dev or static hosts without Netlify Forms.
 */
export function submitToNetlifyForm(email: string): void {
  try {
    const body = new URLSearchParams({
      'form-name': 'early-access',
      email,
    }).toString();

    void fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    }).catch(() => {
      // Ignore network errors outside Netlify runtime
    });
  } catch {
    // Ignore unexpected encoding errors
  }
}
