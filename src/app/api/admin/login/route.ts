import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_EMAIL_COOKIE_NAME,
  getSupabaseConfig,
} from '@/lib/admin/auth';

export async function POST(request: Request) {
  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.json(
      { ok: false, error: 'Supabase no está configurado en el servidor.' },
      { status: 500 }
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = (await request.json()) as { email?: string; password?: string };
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Solicitud inválida.' },
      { status: 400 }
    );
  }

  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return NextResponse.json(
      { ok: false, error: 'Introduce tu email y contraseña.' },
      { status: 400 }
    );
  }

  try {
    const authRes = await fetch(
      `${config.url}/auth/v1/token?grant_type=password`,
      {
        method: 'POST',
        headers: {
          apikey: config.publishableKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        cache: 'no-store',
      }
    );

    if (!authRes.ok) {
      return NextResponse.json(
        { ok: false, error: 'Email o contraseña incorrectos.' },
        { status: 401 }
      );
    }

    const authData = (await authRes.json()) as {
      access_token?: string;
      expires_in?: number;
      user?: { email?: string };
    };

    if (!authData.access_token) {
      return NextResponse.json(
        { ok: false, error: 'No se pudo iniciar sesión.' },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      ok: true,
      email: authData.user?.email ?? email,
    });

    const maxAge = authData.expires_in ?? 3600;
    const isProd = process.env.NODE_ENV === 'production';

    response.cookies.set(ADMIN_COOKIE_NAME, authData.access_token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      path: '/',
      maxAge,
    });
    response.cookies.set(ADMIN_EMAIL_COOKIE_NAME, authData.user?.email ?? email, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      path: '/',
      maxAge,
    });

    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Error de conexión con Supabase Auth.' },
      { status: 502 }
    );
  }
}
