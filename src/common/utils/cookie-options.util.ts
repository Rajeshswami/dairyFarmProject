import { CookieOptions } from 'express';

function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Cross-site cookies (Netlify frontend + Fly API) need
 * SameSite=None + Secure in production.
 */
export function getAuthCookieOptions(
  maxAge?: number,
): CookieOptions {
  const production = isProduction();

  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? 'none' : 'lax',
    path: '/',
    ...(maxAge !== undefined ? { maxAge } : {}),
  };
}

export function getCsrfCookieOptions(
  maxAge: number,
): CookieOptions {
  const production = isProduction();

  return {
    httpOnly: false,
    secure: production,
    sameSite: production ? 'none' : 'lax',
    path: '/',
    maxAge,
  };
}
