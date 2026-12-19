import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'corrala_admin_token';
export const ADMIN_EMAIL_COOKIE_NAME = 'corrala_admin_email';

export interface SupabaseAuthSession {
  accessToken: string;
  email: string;
}

export function getSupabaseConfig(): { url: string; publishableKey: string } | null {
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return null;
  return { url: url.replace(/\/$/, ''), publishableKey };
}

/**
 * Valida la cookie HttpOnly del usuario contra Supabase Auth (/auth/v1/user).
 * Devuelve el access_token para reenviarlo a PostgREST y aplicar RLS real.
 */
export async function getAdminSession(): Promise<SupabaseAuthSession | null> {
  const config = getSupabaseConfig();
  if (!config) return null;

  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!accessToken) return null;

  try {
    const response = await fetch(`${config.url}/auth/v1/user`, {
      headers: {
        apikey: config.publishableKey,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    });

    if (!response.ok) return null;
    const user = (await response.json()) as { email?: string };
    if (!user.email) return null;

    return { accessToken, email: user.email };
  } catch {
    return null;
  }
}

export async function supabaseAdminFetch(
  path: string,
  accessToken: string,
  init?: RequestInit
): Promise<Response> {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error('Supabase no está configurado en variables de entorno.');
  }

  return fetch(`${config.url}/rest/v1/${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      apikey: config.publishableKey,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
}
