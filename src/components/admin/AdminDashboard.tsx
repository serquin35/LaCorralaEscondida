'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { formatPrice } from '@/lib/format';

type Tab = 'carta' | 'eventos' | 'reservas';
type BookingFilter = 'pending' | 'today' | 'confirmed' | 'all';

interface CategoryRow {
  id: string;
  name: string;
  sort_order: number;
}

interface MenuItemRow {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number | string;
  is_vegan: boolean;
  is_gluten_free: boolean;
  is_recommended: boolean;
  is_alcohol_free: boolean;
  available: boolean;
}

interface EventRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  event_type: string;
  date_iso: string;
  start_time: string;
  doors_time: string | null;
  price: number | string | null;
  status: string;
  spots_left: number | null;
  description: string;
  artist: string;
  ticket_url: string | null;
  featured: boolean;
}

interface BookingRow {
  id: string;
  booking_id: string;
  kind: string;
  name: string;
  phone: string;
  email: string | null;
  booking_date: string;
  booking_time: string | null;
  guests: number;
  event_type: string | null;
  notes: string | null;
  status: string;
  decided_by: string | null;
  created_at: string;
}

const inputCls =
  'w-full border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none';

const labelCls = 'text-[11px] font-medium uppercase tracking-widest text-muted-foreground';

const EVENT_TYPES = [
  { value: 'monologo', label: 'Monólogo' },
  { value: 'magia', label: 'Magia' },
  { value: 'musica', label: 'Música en directo' },
  { value: 'bingo_musical', label: 'Bingo musical' },
  { value: 'cata', label: 'Cata guiada' },
];

const EVENT_STATUSES = [
  { value: 'available', label: 'Entradas disponibles' },
  { value: 'few_left', label: 'Últimas plazas' },
  { value: 'sold_out', label: 'Agotado' },
  { value: 'free_entry', label: 'Entrada libre' },
];

export function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('carta');
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemRow[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [bookingFilter, setBookingFilter] = useState<BookingFilter>('pending');
  const [todayISO, setTodayISO] = useState('');

  const [editingItem, setEditingItem] = useState<Partial<MenuItemRow> | null>(null);
  const [editingEvent, setEditingEvent] = useState<Partial<EventRow> | null>(null);
  const [saving, setSaving] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/data', { cache: 'no-store' });
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        email?: string;
        categories?: CategoryRow[];
        menuItems?: MenuItemRow[];
        events?: EventRow[];
        bookings?: BookingRow[];
      };
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Error al cargar los datos.');
        setLoading(false);
        return;
      }
      setUserEmail(data.email ?? '');
      setCategories(data.categories ?? []);
      setMenuItems(data.menuItems ?? []);
      setEvents(data.events ?? []);
      setBookings(data.bookings ?? []);
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const res = await fetch('/api/admin/data', { cache: 'no-store' });
        if (!active) return;
        if (res.status === 401) {
          router.replace('/admin/login');
          return;
        }
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          email?: string;
          categories?: CategoryRow[];
          menuItems?: MenuItemRow[];
          events?: EventRow[];
          bookings?: BookingRow[];
        };
        if (!active) return;
        if (!res.ok || !data.ok) {
          setError(data.error ?? 'Error al cargar los datos.');
          setLoading(false);
          return;
        }
        setTodayISO(new Date().toISOString().slice(0, 10));
        setUserEmail(data.email ?? '');
        setCategories(data.categories ?? []);
        setMenuItems(data.menuItems ?? []);
        setEvents(data.events ?? []);
        setBookings(data.bookings ?? []);
      } catch {
        if (active) setError('Error de conexión con el servidor.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
  };

  const toggleMenuAvailability = async (item: MenuItemRow) => {
    const nextVal = !item.available;
    setMenuItems((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, available: nextVal } : m))
    );
    const res = await fetch('/api/admin/menu', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, available: nextVal }),
    });
    if (!res.ok) {
      setMenuItems((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, available: !nextVal } : m))
      );
      setError('No se pudo actualizar el estado del plato.');
      return;
    }
    showToast(nextVal ? `"${item.name}" disponible` : `"${item.name}" agotado`);
  };

  const saveMenuItem = async () => {
    if (!editingItem) return;
    setSaving(true);
    setError('');
    const isNew = !editingItem.id;
    try {
      const res = await fetch('/api/admin/menu', {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingItem),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Error al guardar el plato.');
        setSaving(false);
        return;
      }
      setEditingItem(null);
      await loadData();
      showToast(isNew ? 'Plato añadido a la carta' : 'Plato actualizado');
    } catch {
      setError('Error de red al guardar el plato.');
    } finally {
      setSaving(false);
    }
  };

  const deleteMenuItem = async (id: string, name: string) => {
    if (!window.confirm(`¿Eliminar "${name}" de la carta?`)) return;
    const res = await fetch(`/api/admin/menu?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      setError('No se pudo eliminar el plato.');
      return;
    }
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
    showToast('Plato eliminado');
  };

  const saveEvent = async () => {
    if (!editingEvent) return;
    setSaving(true);
    setError('');
    const isNew = !editingEvent.id;
    try {
      const res = await fetch('/api/admin/events', {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingEvent),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Error al guardar el evento.');
        setSaving(false);
        return;
      }
      setEditingEvent(null);
      await loadData();
      showToast(isNew ? 'Evento creado' : 'Evento actualizado');
    } catch {
      setError('Error de red al guardar el evento.');
    } finally {
      setSaving(false);
    }
  };

  const deleteEvent = async (id: string, title: string) => {
    if (!window.confirm(`¿Eliminar el evento "${title}"?`)) return;
    const res = await fetch(`/api/admin/events?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      setError('No se pudo eliminar el evento.');
      return;
    }
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
    showToast('Evento eliminado');
  };

  const filteredBookings = useMemo(() => {
    if (bookingFilter === 'pending') return bookings.filter((b) => b.status === 'pending');
    if (bookingFilter === 'confirmed') return bookings.filter((b) => b.status === 'confirmed');
    if (bookingFilter === 'today') return bookings.filter((b) => b.booking_date === todayISO);
    return bookings;
  }, [bookings, bookingFilter, todayISO]);

  const categoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name ?? id;

  return (
    <div className="page-shell flex flex-col gap-6 pt-24 pb-20 md:pt-28">
      {/* Cabecera */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-rule" /> Panel de gestión
          </p>
          <h1 className="editorial-heading mt-2 text-4xl text-foreground md:text-5xl">
            La Corrala <em>Admin</em>
          </h1>
          {userEmail ? (
            <p className="mt-1 text-xs text-muted-foreground">{userEmail}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-2 border border-border bg-card px-3 py-2 text-xs text-foreground hover:border-primary/40"
          >
            <RefreshCw className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Actualizar</span>
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 border border-border bg-card px-3 py-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* Toast / Error */}
      {toast ? (
        <div className="flex items-center gap-2 border border-primary/40 bg-secondary px-4 py-2.5 text-xs text-foreground">
          <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-destructive/50 bg-destructive/15 px-4 py-3 text-xs text-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {/* Pestañas */}
      <div className="menu-tabs !mt-0" role="tablist" aria-label="Secciones del panel">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'carta'}
          onClick={() => setTab('carta')}
          className={`menu-tab inline-flex items-center gap-2${tab === 'carta' ? ' is-active' : ''}`}
        >
          <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Carta ({menuItems.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'eventos'}
          onClick={() => setTab('eventos')}
          className={`menu-tab inline-flex items-center gap-2${tab === 'eventos' ? ' is-active' : ''}`}
        >
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Eventos ({events.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'reservas'}
          onClick={() => setTab('reservas')}
          className={`menu-tab inline-flex items-center gap-2${tab === 'reservas' ? ' is-active' : ''}`}
        >
          <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reservas ({bookings.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
          <span>Cargando datos de Supabase...</span>
        </div>
      ) : null}

      {/* TAB CARTA */}
      {!loading && tab === 'carta' ? (
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Los cambios se publican al instante en la web.
            </p>
            <button
              type="button"
              onClick={() =>
                setEditingItem({
                  category_id: categories[0]?.id ?? 'tapas',
                  name: '',
                  description: '',
                  price: 0,
                  available: true,
                  is_vegan: false,
                  is_gluten_free: false,
                  is_recommended: false,
                  is_alcohol_free: false,
                })
              }
              className="button button-copper !min-h-0 !py-2 !px-3.5"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nuevo plato</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-3 border bg-card p-4 ${
                  item.available ? 'border-border' : 'border-destructive/40 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-widest text-primary">
                      {categoryName(item.category_id)}
                    </span>
                    <h3 className="font-serif text-xl text-foreground">{item.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm tabular-nums text-primary">
                    {formatPrice(Number(item.price))}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <button
                    type="button"
                    onClick={() => void toggleMenuAvailability(item)}
                    className={`border px-2.5 py-1 text-[11px] font-medium ${
                      item.available
                        ? 'border-accent/60 bg-accent/20 text-foreground'
                        : 'border-destructive/50 bg-destructive/20 text-destructive'
                    }`}
                  >
                    {item.available ? 'Disponible' : 'Agotado'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingItem({ ...item })}
                      className="border border-border px-2.5 py-1 text-xs text-foreground hover:border-primary/50"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar ${item.name}`}
                      onClick={() => void deleteMenuItem(item.id, item.name)}
                      className="border border-border p-1.5 text-muted-foreground hover:border-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB EVENTOS */}
      {!loading && tab === 'eventos' ? (
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Gestiona monólogos, magia, música y enlaces de entradas.
            </p>
            <button
              type="button"
              onClick={() =>
                setEditingEvent({
                  title: '',
                  subtitle: '',
                  event_type: 'monologo',
                  date_iso: todayISO,
                  start_time: '21:30',
                  doors_time: '21:00',
                  price: 12,
                  status: 'available',
                  spots_left: 20,
                  description: '',
                  artist: '',
                  ticket_url: '',
                  featured: false,
                })
              }
              className="button button-copper !min-h-0 !py-2 !px-3.5"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nuevo evento</span>
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-3 border border-border bg-card p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider text-primary">
                    <span className="font-mono tabular-nums">{ev.date_iso}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">{ev.start_time} h</span>
                    <span>·</span>
                    <span>
                      {ev.price !== null ? formatPrice(Number(ev.price)) : 'Libre'}
                    </span>
                  </div>
                  <h3 className="mt-1 font-serif text-xl text-foreground">{ev.title}</h3>
                  <p className="text-xs text-muted-foreground">{ev.artist}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingEvent({ ...ev })}
                    className="border border-border px-3 py-1.5 text-xs text-foreground hover:border-primary/50"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar ${ev.title}`}
                    onClick={() => void deleteEvent(ev.id, ev.title)}
                    className="border border-border p-1.5 text-muted-foreground hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB RESERVAS (Solo lectura) */}
      {!loading && tab === 'reservas' ? (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'pending', label: 'Pendientes' },
                { id: 'today', label: 'Hoy' },
                { id: 'confirmed', label: 'Confirmadas' },
                { id: 'all', label: 'Todas' },
              ] as Array<{ id: BookingFilter; label: string }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setBookingFilter(f.id)}
                className={`border px-3 py-1.5 text-xs font-medium ${
                  bookingFilter === f.id
                    ? 'border-primary bg-secondary text-primary'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="border border-border bg-card p-8 text-center text-sm text-muted-foreground">
              No hay reservas en este filtro.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredBookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col gap-2 border border-border bg-card p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-primary">{b.booking_id}</span>
                      <span className="text-xs text-muted-foreground">
                        · {b.kind === 'group' ? 'Grupo' : 'Mesa'}
                      </span>
                    </div>
                    <span
                      className={`border px-2 py-0.5 text-[11px] font-medium ${
                        b.status === 'confirmed'
                          ? 'border-accent/60 bg-accent/20 text-foreground'
                          : b.status === 'rejected'
                            ? 'border-destructive/50 bg-destructive/20 text-destructive'
                            : 'border-warning/50 bg-warning/15 text-warning'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl text-foreground">{b.name}</h3>
                    <span className="font-mono text-xs tabular-nums text-foreground">
                      {b.booking_date}
                      {b.booking_time ? ` · ${b.booking_time} h` : ''} · {b.guests} pers.
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>Tel: {b.phone}</span>
                    {b.email ? <span>{b.email}</span> : null}
                    {b.decided_by ? <span>Gestionada por {b.decided_by}</span> : null}
                  </div>
                  {b.notes ? (
                    <p className="text-xs italic text-foreground/80">“{b.notes}”</p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* MODAL EDICIÓN PLATO */}
      {editingItem ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="max-h-[90svh] w-full max-w-lg overflow-y-auto border border-primary/40 bg-card p-6">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <h2 className="font-serif text-2xl text-foreground">
                {editingItem.id ? 'Editar plato' : 'Nuevo plato'}
              </h2>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setEditingItem(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-3.5">
              <div>
                <label className={labelCls}>Categoría</label>
                <select
                  className={inputCls}
                  value={editingItem.category_id ?? 'tapas'}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, category_id: e.target.value })
                  }
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Nombre *</label>
                <input
                  className={inputCls}
                  value={editingItem.name ?? ''}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Precio (€) *</label>
                <input
                  type="number"
                  step="0.10"
                  min="0"
                  className={`${inputCls} font-mono tabular-nums`}
                  value={editingItem.price ?? 0}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, price: e.target.value })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Descripción</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={editingItem.description ?? ''}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, description: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="accent-[#c68b59]"
                    checked={Boolean(editingItem.available)}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, available: e.target.checked })
                    }
                  />
                  Disponible
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="accent-[#c68b59]"
                    checked={Boolean(editingItem.is_recommended)}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, is_recommended: e.target.checked })
                    }
                  />
                  De la casa
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="accent-[#c68b59]"
                    checked={Boolean(editingItem.is_vegan)}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, is_vegan: e.target.checked })
                    }
                  />
                  Vegano
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="accent-[#c68b59]"
                    checked={Boolean(editingItem.is_gluten_free)}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, is_gluten_free: e.target.checked })
                    }
                  />
                  Sin gluten
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="accent-[#c68b59]"
                    checked={Boolean(editingItem.is_alcohol_free)}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, is_alcohol_free: e.target.checked })
                    }
                  />
                  0,0% Sin alcohol
                </label>
              </div>

              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="button button-outline"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveMenuItem()}
                  className="button button-copper disabled:opacity-60"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>{saving ? 'Guardando...' : 'Guardar'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* MODAL EDICIÓN EVENTO */}
      {editingEvent ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="max-h-[90svh] w-full max-w-lg overflow-y-auto border border-primary/40 bg-card p-6">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <h2 className="font-serif text-2xl text-foreground">
                {editingEvent.id ? 'Editar evento' : 'Nuevo evento'}
              </h2>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setEditingEvent(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-3.5">
              <div>
                <label className={labelCls}>Título *</label>
                <input
                  className={inputCls}
                  value={editingEvent.title ?? ''}
                  onChange={(e) =>
                    setEditingEvent({ ...editingEvent, title: e.target.value })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Subtítulo</label>
                <input
                  className={inputCls}
                  value={editingEvent.subtitle ?? ''}
                  onChange={(e) =>
                    setEditingEvent({ ...editingEvent, subtitle: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Formato</label>
                  <select
                    className={inputCls}
                    value={editingEvent.event_type ?? 'monologo'}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, event_type: e.target.value })
                    }
                  >
                    {EVENT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Estado</label>
                  <select
                    className={inputCls}
                    value={editingEvent.status ?? 'available'}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, status: e.target.value })
                    }
                  >
                    {EVENT_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Fecha *</label>
                  <input
                    type="date"
                    className={`${inputCls} font-mono tabular-nums`}
                    value={editingEvent.date_iso ?? ''}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, date_iso: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Hora *</label>
                  <input
                    className={`${inputCls} font-mono tabular-nums`}
                    placeholder="21:30"
                    value={editingEvent.start_time ?? ''}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, start_time: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Precio (€, vacío = libre)</label>
                  <input
                    type="number"
                    step="0.50"
                    min="0"
                    className={`${inputCls} font-mono tabular-nums`}
                    value={editingEvent.price ?? ''}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, price: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Artista / Ponente</label>
                  <input
                    className={inputCls}
                    value={editingEvent.artist ?? ''}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, artist: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Enlace de entradas (opcional)</label>
                <input
                  type="url"
                  className={inputCls}
                  placeholder="https://..."
                  value={editingEvent.ticket_url ?? ''}
                  onChange={(e) =>
                    setEditingEvent({ ...editingEvent, ticket_url: e.target.value })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Descripción</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={editingEvent.description ?? ''}
                  onChange={(e) =>
                    setEditingEvent({ ...editingEvent, description: e.target.value })
                  }
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  className="accent-[#c68b59]"
                  checked={Boolean(editingEvent.featured)}
                  onChange={(e) =>
                    setEditingEvent({ ...editingEvent, featured: e.target.checked })
                  }
                />
                Destacado en la Home
              </label>

              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="button button-outline"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveEvent()}
                  className="button button-copper disabled:opacity-60"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>{saving ? 'Guardando...' : 'Guardar'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
