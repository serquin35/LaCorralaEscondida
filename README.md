# La Corrala Escondida

Web oficial, carta digital interactiva, agenda de eventos, sistema de reservas automatizado y panel de administración para **La Corrala Escondida** (Calle Damas 9, 28801 Alcalá de Henares, Madrid).

- **Demo en producción (Vercel):** https://la-corrala-escondida.vercel.app
- **Documentación completa y hoja de ruta:** [ARCHITECTURE_CORRALA.md](./ARCHITECTURE_CORRALA.md)
- **Guía de diseño y tokens:** [skill-corrala-ui-builder.md](./skill-corrala-ui-builder.md)

## Stack principal

- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Lucide React
- **CMS / Base de datos / Auth:** Supabase (PostgreSQL + RLS + Supabase Auth)
- **Automatizaciones:** n8n (`WF-01A` reservas, `WF-01B` confirmación Telegram + email, `WF-03` seguimiento reseñas)
- **Notificaciones:** Telegram (`@corralabot`) + Gmail OAuth (temporal hasta dominio propio)
- **Hosting actual:** Vercel (tier gratuito, despliegue automático desde `main`)

## Estado por fases

- [x] **FASE 0** — Arquitectura, principios y seguridad
- [x] **FASE 1** — Prototipo UI mobile-first (`Home`, `Carta`, `Eventos`)
- [x] **FASE 2** — Formularios, Supabase CMS y automatizaciones `WF-01A`, `WF-01B` y `WF-03`
- [x] **FASE 3** — Despliegue en Vercel y panel `/admin` MVP (Carta, Eventos, Reservas)
- [ ] **FASE 4** — Paso a producción definitiva (dominio propio, email profesional con Resend/Brevo, grupo Telegram del equipo, datos fiscales y fotos reales)

El detalle completo y las **posibles mejoras a futuro** están en [ARCHITECTURE_CORRALA.md](./ARCHITECTURE_CORRALA.md).

## Desarrollo local

1. Instala dependencias:

```bash
npm install
```

2. Copia `.env.example` a `.env.local` y rellena las variables:

```bash
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
N8N_BOOKING_WEBHOOK_URL=
N8N_WEBHOOK_SECRET=
```

3. Arranca el servidor de desarrollo:

```bash
npm run dev
```

Abre `http://localhost:3000`.

## Scripts disponibles

- `npm run dev` — servidor de desarrollo
- `npm run build` — compilación de producción (TypeScript + Turbopack)
- `npm run start` — ejecuta el build de producción
- `npm run lint` — validación con ESLint

## Migraciones SQL (Supabase)

Ejecuta en orden en el **SQL Editor** de Supabase si creas un proyecto desde cero:

1. `supabase/migrations/001_initial_schema.sql` — tablas, RLS público, `GRANT` y datos iniciales
2. `supabase/migrations/002_admin_rls.sql` — función `public.is_corrala_admin()` y políticas del panel `/admin`
