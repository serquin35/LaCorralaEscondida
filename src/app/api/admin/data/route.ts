import { NextResponse } from 'next/server';
import { getAdminSession, supabaseAdminFetch } from '@/lib/admin/auth';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }

  try {
    const [categoriesRes, itemsRes, eventsRes, bookingsRes] = await Promise.all([
      supabaseAdminFetch('menu_categories?order=sort_order.asc', session.accessToken),
      supabaseAdminFetch('menu_items?order=category_id.asc,name.asc', session.accessToken),
      supabaseAdminFetch('events?order=date_iso.asc', session.accessToken),
      supabaseAdminFetch('bookings?order=booking_date.desc,created_at.desc&limit=100', session.accessToken),
    ]);

    if (!itemsRes.ok || !eventsRes.ok || !bookingsRes.ok) {
      const detail = !bookingsRes.ok
        ? await bookingsRes.text()
        : !itemsRes.ok
          ? await itemsRes.text()
          : await eventsRes.text();
      return NextResponse.json(
        {
          ok: false,
          error:
            'Tu usuario no tiene permisos RLS en Supabase. Ejecuta 002_admin_rls.sql con tu email.',
          detail,
        },
        { status: 403 }
      );
    }

    const [categories, menuItems, events, bookings] = await Promise.all([
      categoriesRes.json(),
      itemsRes.json(),
      eventsRes.json(),
      bookingsRes.json(),
    ]);

    return NextResponse.json({
      ok: true,
      email: session.email,
      categories,
      menuItems,
      events,
      bookings,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Error al consultar Supabase.' },
      { status: 502 }
    );
  }
}
