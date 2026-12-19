'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Loader2,
  Sparkles,
  Users,
} from 'lucide-react';
import type { BookingStatus, GroupInquiry } from '@/domain/types/Booking';

interface GroupInquiryFormProps {
  whatsappUrl: string;
}

const inputClassName =
  'w-full border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-primary focus:outline-none';

const labelClassName =
  'flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-muted-foreground';

export function GroupInquiryForm({ whatsappUrl }: GroupInquiryFormProps) {
  const [status, setStatus] = useState<BookingStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const [eventType, setEventType] =
    useState<GroupInquiry['eventType']>('cumpleanos');
  const [guests, setGuests] = useState(16);
  const [date, setDate] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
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
          kind: 'group',
          eventType,
          guests,
          date,
          name,
          phone,
          email,
          notes: message || undefined,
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
          data.error ?? 'No hemos podido registrar tu consulta. Inténtalo de nuevo.'
        );
        return;
      }

      setReferenceId(data.referenceId ?? null);
      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMessage(
        'Error de red al enviar la consulta. Puedes escribirnos directamente por WhatsApp.'
      );
    }
  };

  if (status === 'success') {
    return (
      <div className="flex flex-col gap-4 border border-primary/40 bg-card p-6 md:p-8">
        <div className="flex items-center gap-3 text-primary">
          <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
          <h3 className="font-serif text-2xl font-normal text-foreground">
            Consulta para grupo recibida
          </h3>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Gracias, <strong className="text-foreground">{name}</strong>. Revisaremos
          la disponibilidad para vuestro grupo de{' '}
          <strong className="text-foreground">{guests} personas</strong> el{' '}
          <strong className="text-foreground">{date}</strong> y te responderemos con
          propuestas de menú cerrado o picoteo.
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
              setMessage('');
            }}
            className="button button-outline"
          >
            Enviar otra consulta
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="button button-copper"
          >
            Hablar por WhatsApp <ArrowUpRight aria-hidden="true" />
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
          <label htmlFor="group-type" className={labelClassName}>
            <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Tipo de evento</span>
          </label>
          <select
            id="group-type"
            value={eventType}
            onChange={(e) =>
              setEventType(e.target.value as GroupInquiry['eventType'])
            }
            className={inputClassName}
          >
            <option value="cumpleanos">Cumpleaños / Fiesta</option>
            <option value="empresa">Cena de empresa</option>
            <option value="privado">Evento privado</option>
            <option value="otro">Otra celebración</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="group-guests" className={labelClassName}>
            <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Personas aprox.</span>
          </label>
          <input
            id="group-guests"
            type="number"
            min={8}
            max={80}
            required
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className={`${inputClassName} font-mono tabular-nums`}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="group-date" className={labelClassName}>
            <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Fecha prevista</span>
          </label>
          <input
            id="group-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`${inputClassName} font-mono tabular-nums`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="group-name" className={labelClassName}>
            Nombre y apellidos *
          </label>
          <input
            id="group-name"
            type="text"
            required
            placeholder="Ej. Carlos Mendoza"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClassName}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="group-phone" className={labelClassName}>
            Teléfono / WhatsApp *
          </label>
          <input
            id="group-phone"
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
        <label htmlFor="group-email" className={labelClassName}>
          Email de contacto *
        </label>
        <input
          id="group-email"
          type="email"
          required
          placeholder="tu@correo.es"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClassName}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="group-message" className={labelClassName}>
          Cuéntanos qué tienes en mente
        </label>
        <textarea
          id="group-message"
          rows={4}
          placeholder="Horario aproximado, formato de picoteo o cena sentada, barra libre de cócteles, música..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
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
          para recibir respuesta sobre mi evento.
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

      <button
        type="submit"
        disabled={status === 'sending'}
        className="button button-copper w-fit disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === 'sending' ? (
          <>
            <Loader2 className="animate-spin" aria-hidden="true" />
            <span>Enviando consulta...</span>
          </>
        ) : (
          <>
            <span>Enviar propuesta de grupo</span>
            <ArrowUpRight aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
