import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { getAdminSession, supabaseAdminFetch } from '@/lib/admin/auth';

function slugifyId(name: string): string {
  const clean = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);
  return `${clean || 'plato'}-${Date.now().toString(36).slice(-4)}`;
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

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const categoryId = typeof body.category_id === 'string' ? body.category_id : 'tapas';
  const price = Number(body.price);

  if (!name || !Number.isFinite(price) || price < 0) {
    return NextResponse.json(
      { ok: false, error: 'Nombre y precio válido son obligatorios.' },
      { status: 400 }
    );
  }

  const row = {
    id: slugifyId(name),
    category_id: categoryId,
    name,
    description,
    price,
    allergens: Array.isArray(body.allergens) ? body.allergens : [],
    is_vegan: Boolean(body.is_vegan),
    is_gluten_free: Boolean(body.is_gluten_free),
    is_recommended: Boolean(body.is_recommended),
    is_alcohol_free: Boolean(body.is_alcohol_free),
    available: body.available !== false,
  };

  const res = await supabaseAdminFetch('menu_items', session.accessToken, {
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
  return NextResponse.json({ ok: true, item: created[0] ?? row });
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
    return NextResponse.json({ ok: false, error: 'Falta el id del plato.' }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.name === 'string') updates.name = body.name.trim();
  if (typeof body.description === 'string') updates.description = body.description.trim();
  if (typeof body.category_id === 'string') updates.category_id = body.category_id;
  if (body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json({ ok: false, error: 'Precio inválido.' }, { status: 400 });
    }
    updates.price = price;
  }
  if (typeof body.available === 'boolean') updates.available = body.available;
  if (typeof body.is_vegan === 'boolean') updates.is_vegan = body.is_vegan;
  if (typeof body.is_gluten_free === 'boolean') updates.is_gluten_free = body.is_gluten_free;
  if (typeof body.is_recommended === 'boolean') updates.is_recommended = body.is_recommended;
  if (typeof body.is_alcohol_free === 'boolean') updates.is_alcohol_free = body.is_alcohol_free;

  const res = await supabaseAdminFetch(
    `menu_items?id=eq.${encodeURIComponent(id)}`,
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
  return NextResponse.json({ ok: true, item: updated[0] ?? null });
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
    `menu_items?id=eq.${encodeURIComponent(id)}`,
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
