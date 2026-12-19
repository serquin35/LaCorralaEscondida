'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Users,
} from 'lucide-react';
import type { BookingStatus } from '@/domain/types/Booking';

interface BookingFormProps {
  whatsappUrl: string;
}

const TIME_SLOTS = [
  '13:30',
  '14:30',
  '19:30',
  '20:30',
  '21:00',
  '21:30',
  '22:00',
  '22:30',
  '23:00',
];

const inputClassName =
  'w-full border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-primary focus:outline-none';

const labelClassName =
  'flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-muted-foreground';

export function BookingForm({ whatsappUrl }: BookingFormProps) {
  const [status, setStatus] = useState<BookingStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('21:00');
  const [zonePreference, setZonePreference] = useState<'indiferente' | 'corrala' | 'barra'>('indiferente');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [website, setWebsite] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMessage('');

    try {
      const response = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'table',
          guests,
          date,
          time,
          zonePreference,
          name,
          phone,
          email: email || undefined,
          notes: notes || undefined,
          website,
          privacyAccepted,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        referenceId?: string;
      };

      if (!response.ok || !data.ok) {
        setStatus('error');
        setErrorMessage(
          data.error ?? 'No hemos podido enviar la reserva. Inténtalo de nuevo.'
        );
        return;
      }

      setReferenceId(data.referenceId ?? null);
      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMessage(
        'Error de red al enviar la solicitud. Puedes escribirnos directamente por WhatsApp.'
      );
    }
  };

  if (status === 'success') {
    return (
      <div className="flex flex-col gap-4 border border-primary/40 bg-card p-6 md:p-8">
        <div className="flex items-center gap-3 text-primary">
          <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
          <h3 className="font-serif text-2xl font-normal text-foreground">
            Solicitud de reserva recibida
          </h3>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Gracias, <strong className="text-foreground">{name}</strong>. Hemos
          registrado tu petición para <strong className="text-foreground">{guests} personas</strong>{' '}
          el <strong className="text-foreground">{date}</strong> a las{' '}
          <strong className="text-foreground">{time} h</strong>. En breve te
          confirmaremos disponibilidad.
        </p>
        {referenceId ? (
          <p className="font-mono text-xs text-primary">
            Referencia: {referenceId}
          </p>
        ) : null}
        <div className="mt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setStatus('idle');
              setNotes('');
            }}
            className="button button-outline"
          >
            Hacer otra reserva
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="button button-copper"
          >
            Escribir por WhatsApp <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 border border-border bg-card p-6 md:p-8"
      noValidate
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-2">
          <label htmlFor="booking-guests" className={labelClassName}>
            <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Personas</span>
          </label>
          <input
            id="booking-guests"
            type="number"
            min={1}
            max={20}
            required
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className={`${inputClassName} font-mono tabular-nums`}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="booking-date" className={labelClassName}>
            <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Fecha</span>
          </label>
          <input
            id="booking-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`${inputClassName} font-mono tabular-nums`}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="booking-time" className={labelClassName}>
            <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Hora</span>
          </label>
          <select
            id="booking-time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className={`${inputClassName} font-mono tabular-nums`}
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot} h
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className={labelClassName}>Zona preferida</span>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'indiferente', label: 'Indiferente' },
            { id: 'corrala', label: 'Patio / Corrala' },
            { id: 'barra', label: 'Zona barra' },
          ].map((zone) => {
            const active = zonePreference === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() =>
                  setZonePreference(zone.id as 'indiferente' | 'corrala' | 'barra')
                }
                aria-pressed={active}
                className={`border px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary bg-secondary text-primary'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="booking-name" className={labelClassName}>
            Nombre y apellidos *
          </label>
          <input
            id="booking-name"
            type="text"
            required
            placeholder="Ej. Laura Martín"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClassName}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="booking-phone" className={labelClassName}>
            Teléfono / WhatsApp *
          </label>
          <input
            id="booking-phone"
            type="tel"
            required
            placeholder="600 123 456"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={`${inputClassName} font-mono tabular-nums`}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="booking-email" className={labelClassName}>
          Email (opcional, para confirmación)
        </label>
        <input
          id="booking-email"
          type="email"
          placeholder="tu@correo.es"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="booking-notes" className={labelClassName}>
          Notas o alergias (opcional)
        </label>
        <textarea
          id="booking-notes"
          rows={3}
          placeholder="Celebración, carrito de bebé, intolerancias..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={inputClassName}
        />
      </div>

      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
        <input
          type="checkbox"
          checked={privacyAccepted}
          onChange={(e) => setPrivacyAccepted(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#c68b59]"
        />
        <span>
          He leído y acepto la{' '}
          <Link href="/legal/privacidad" className="text-primary underline">
            política de privacidad
          </Link>{' '}
          para gestionar mi reserva.
        </span>
      </label>

      {status === 'error' && errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-destructive/50 bg-destructive/15 p-3.5 text-xs text-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="button button-copper disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'sending' ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              <span>Enviando solicitud...</span>
            </>
          ) : (
            <>
              <span>Solicitar reserva</span>
              <ArrowUpRight aria-hidden="true" />
            </>
          )}
        </button>

        <span className="text-xs text-muted-foreground">
          ¿Más de 12 personas?{' '}
          <Link href="/grupos" className="text-primary underline">
            Consulta eventos de grupo
          </Link>
        </span>
      </div>
    </form>
  );
}
