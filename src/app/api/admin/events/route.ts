import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { getAdminSession, supabaseAdminFetch } from '@/lib/admin/auth';

function slugify(title: string): string {
  const clean = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return `${clean || 'evento'}-${Date.now().toString(36).slice(-4)}`;
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'JSON inválido' }, { status: 400 });
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const dateIso = typeof body.date_iso === 'string' ? body.date_iso.trim() : '';
  const startTime = typeof body.start_time === 'string' ? body.start_time.trim() : '';

  if (!title || !dateIso || !startTime) {
    return NextResponse.json(
      { ok: false, error: 'Título, fecha y hora son obligatorios.' },
      { status: 400 }
    );
  }

  const slug = slugify(title);
  const priceVal =
    body.price === '' || body.price === null || body.price === undefined
      ? null
      : Number(body.price);

  const spotsVal =
    body.spots_left === '' || body.spots_left === null || body.spots_left === undefined
      ? null
      : Number(body.spots_left);

  const row = {
    id: `evt-${slug}`,
    slug,
    title,
    subtitle: typeof body.subtitle === 'string' ? body.subtitle.trim() : '',
    event_type: typeof body.event_type === 'string' ? body.event_type : 'musica',
    date_iso: dateIso,
    start_time: startTime,
    doors_time: typeof body.doors_time === 'string' && body.doors_time.trim() ? body.doors_time.trim() : null,
    price: priceVal !== null && Number.isFinite(priceVal) ? priceVal : null,
    status: typeof body.status === 'string' ? body.status : 'available',
    spots_left: spotsVal !== null && Number.isFinite(spotsVal) ? spotsVal : null,
    description: typeof body.description === 'string' ? body.description.trim() : '',
    artist: typeof body.artist === 'string' ? body.artist.trim() : '',
    ticket_url: typeof body.ticket_url === 'string' && body.ticket_url.trim() ? body.ticket_url.trim() : null,
    featured: Boolean(body.featured),
  };

  const res = await supabaseAdminFetch('events', session.accessToken, {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(row),
  });

  if (!res.ok) {
    const errText = await res.text();
    return NextResponse.json({ ok: false, error: errText }, { status: res.status });
  }

  revalidateTag('corrala-content', 'max');
  const created = (await res.json()) as unknown[];
  return NextResponse.json({ ok: true, event: created[0] ?? row });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'JSON inválido' }, { status: 400 });
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  if (!id) {
    return NextResponse.json({ ok: false, error: 'Falta el id del evento.' }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.title === 'string') updates.title = body.title.trim();
  if (typeof body.subtitle === 'string') updates.subtitle = body.subtitle.trim();
  if (typeof body.event_type === 'string') updates.event_type = body.event_type;
  if (typeof body.date_iso === 'string') updates.date_iso = body.date_iso.trim();
  if (typeof body.start_time === 'string') updates.start_time = body.start_time.trim();
  if (body.doors_time !== undefined) {
    updates.doors_time =
      typeof body.doors_time === 'string' && body.doors_time.trim()
        ? body.doors_time.trim()
        : null;
  }
  if (body.price !== undefined) {
    const p = body.price === '' || body.price === null ? null : Number(body.price);
    updates.price = p !== null && Number.isFinite(p) ? p : null;
  }
  if (typeof body.status === 'string') updates.status = body.status;
  if (body.spots_left !== undefined) {
    const s =
      body.spots_left === '' || body.spots_left === null ? null : Number(body.spots_left);
    updates.spots_left = s !== null && Number.isFinite(s) ? s : null;
  }
  if (typeof body.description === 'string') updates.description = body.description.trim();
  if (typeof body.artist === 'string') updates.artist = body.artist.trim();
  if (body.ticket_url !== undefined) {
    updates.ticket_url =
      typeof body.ticket_url === 'string' && body.ticket_url.trim()
        ? body.ticket_url.trim()
        : null;
  }
  if (typeof body.featured === 'boolean') updates.featured = body.featured;

  const res = await supabaseAdminFetch(
    `events?id=eq.${encodeURIComponent(id)}`,
    session.accessToken,
    {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(updates),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    return NextResponse.json({ ok: false, error: errText }, { status: res.status });
  }

  revalidateTag('corrala-content', 'max');
  const updated = (await res.json()) as unknown[];
  return NextResponse.json({ ok: true, event: updated[0] ?? null });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ ok: false, error: 'Falta el id.' }, { status: 400 });
  }

  const res = await supabaseAdminFetch(
    `events?id=eq.${encodeURIComponent(id)}`,
    session.accessToken,
    { method: 'DELETE' }
  );

  if (!res.ok) {
    const errText = await res.text();
    return NextResponse.json({ ok: false, error: errText }, { status: res.status });
  }

  revalidateTag('corrala-content', 'max');
  return NextResponse.json({ ok: true });
}
