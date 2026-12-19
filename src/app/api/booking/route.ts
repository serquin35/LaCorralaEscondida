import { NextResponse } from 'next/server';

interface BookingPayload {
  kind?: 'table' | 'group';
  name?: string;
  phone?: string;
  email?: string;
  date?: string;
  time?: string;
  guests?: number | string;
  notes?: string;
  zonePreference?: string;
  eventType?: string;
  privacyAccepted?: boolean;
  website?: string; // Honeypot invisible para bots
}

export async function POST(request: Request) {
  let body: BookingPayload;

  try {
    body = (await request.json()) as BookingPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Cuerpo de la solicitud inválido.' },
      { status: 400 }
    );
  }

  // 1. Filtro anti-spam silencioso (si un bot rellena el campo oculto)
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return NextResponse.json({ ok: true, status: 'pending' }, { status: 200 });
  }

  const kind = body.kind === 'group' ? 'group' : 'table';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const date = typeof body.date === 'string' ? body.date.trim() : '';
  const guests = Number(body.guests);

  if (!name || name.length < 2) {
    return NextResponse.json(
      { ok: false, error: 'Por favor, indica tu nombre completo.' },
      { status: 400 }
    );
  }

  if (!phone || phone.length < 6) {
    return NextResponse.json(
      { ok: false, error: 'Por favor, indica un teléfono de contacto válido.' },
      { status: 400 }
    );
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return NextResponse.json(
      { ok: false, error: 'Por favor, indica un email válido para enviarte la confirmación.' },
      { status: 400 }
    );
  }

  if (!date) {
    return NextResponse.json(
      { ok: false, error: 'Por favor, selecciona una fecha.' },
      { status: 400 }
    );
  }

  if (!Number.isFinite(guests) || guests < 1 || guests > 80) {
    return NextResponse.json(
      { ok: false, error: 'El número de personas debe estar entre 1 y 80.' },
      { status: 400 }
    );
  }

  if (kind === 'table' && (!body.time || typeof body.time !== 'string')) {
    return NextResponse.json(
      { ok: false, error: 'Por favor, selecciona una hora aproximada.' },
      { status: 400 }
    );
  }

  if (!body.privacyAccepted) {
    return NextResponse.json(
      { ok: false, error: 'Debes aceptar la política de privacidad para continuar.' },
      { status: 400 }
    );
  }

  const bookingId = `COR-${Date.now().toString(36).toUpperCase()}`;

  const normalizedPayload = {
    bookingId,
    kind,
    name,
    phone,
    email,
    date,
    time: typeof body.time === 'string' ? body.time.trim() : null,
    guests,
    zonePreference: null,
    eventType: body.eventType ?? null,
    notes: typeof body.notes === 'string' ? body.notes.trim() : '',
    status: 'pending',
    source: 'web-lacorrala',
    submittedAt: new Date().toISOString(),
  };

  const webhookUrl = process.env.N8N_BOOKING_WEBHOOK_URL;
  const webhookSecret = process.env.N8N_WEBHOOK_SECRET;

  if (!webhookUrl) {
    return NextResponse.json(
      {
        ok: true,
        mode: 'demo',
        referenceId: bookingId,
        message: 'Solicitud recibida en modo prueba (webhook n8n aún no configurado).',
      },
      { status: 200 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (webhookSecret) {
      headers['X-Webhook-Secret'] = webhookSecret;
    }

    const n8nResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(normalizedPayload),
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!n8nResponse.ok) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'No pudimos registrar tu solicitud en este momento. Por favor, inténtalo de nuevo o escríbenos por WhatsApp.',
        },
        { status: 502 }
      );
    }

    let n8nData: { referenceId?: string } = {};
    try {
      n8nData = (await n8nResponse.json()) as { referenceId?: string };
    } catch {
      n8nData = {};
    }

    return NextResponse.json(
      {
        ok: true,
        mode: 'n8n',
        referenceId: n8nData.referenceId ?? bookingId,
        message: 'Solicitud enviada correctamente.',
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Error de conexión con el sistema de reservas. Por favor, inténtalo de nuevo o contáctanos por WhatsApp.',
      },
      { status: 502 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
