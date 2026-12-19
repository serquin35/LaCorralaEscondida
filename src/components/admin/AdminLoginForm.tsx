'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowUpRight, Loader2, Lock } from 'lucide-react';

const inputClassName =
  'w-full border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-primary focus:outline-none';

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'No se pudo iniciar sesión.');
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Error de conexión. Inténtalo de nuevo.');
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-md flex-col gap-5 border border-border bg-card p-6 md:p-8"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center border border-primary/40 bg-secondary text-primary">
          <Lock className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Acceso privado
          </p>
          <h1 className="font-serif text-2xl font-normal text-foreground">
            Panel La Corrala
          </h1>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="admin-email"
          className="text-xs font-medium uppercase tracking-widest text-muted-foreground"
        >
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@correo.es"
          className={inputClassName}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="admin-password"
          className="text-xs font-medium uppercase tracking-widest text-muted-foreground"
        >
          Contraseña
        </label>
        <input
          id="admin-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className={inputClassName}
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-destructive/50 bg-destructive/15 p-3 text-xs text-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="button button-copper w-full disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin" aria-hidden="true" />
            <span>Entrando...</span>
          </>
        ) : (
          <>
            <span>Entrar al panel</span>
            <ArrowUpRight aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
