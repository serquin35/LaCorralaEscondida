# ARCHITECTURE — LA CORRALA ESCONDIDA

> **Versión:** 2.0  
> **Fecha de actualización:** 20 Diciembre 2026  
> **Estado:** FASE 0, 1, 2 y 3 completadas — En vivo en Vercel (staging gratuito)  
> **URL actual:** `https://la-corrala-escondida.vercel.app`  
> **Repositorio:** `https://github.com/serquin35/LaCorralaEscondida`  
> **Ubicación física:** Calle Damas 9, 28801 Alcalá de Henares, Madrid  
> **Teléfono / WhatsApp:** `+34 603 39 48 65`  
> **Ficha Google Maps:** `https://maps.app.goo.gl/WcZMiGyF39Uib8ha6`

---

## 1. Principios Arquitectónicos

1. **Performance-First & Mobile-First** — El 85%+ del tráfico llega desde móvil (Google Maps / Instagram). Diseño editorial cálido optimizado desde `390px`.
2. **UI Tonta (Presentational)** — Los componentes solo renderizan datos. Sin lógica de negocio ni credenciales en el cliente.
3. **Contenido Desacoplado (Headless CMS)** — Carta, precios, horarios y eventos se leen desde Supabase vía `CmsContentProvider` con caché (`use cache` + `cacheTag('corrala-content')`) y fallback automático a `MockContentProvider`.
4. **Automatización Asíncrona en n8n** — Todas las reservas, aprobaciones desde Telegram, confirmaciones por email y solicitudes de reseñas se procesan en n8n.
5. **Seguridad por Capas** — Proxy SSR `/api/booking` con `X-Webhook-Secret`, honeypot anti-spam y timeout; panel `/admin` protegido con Supabase Auth (`HttpOnly` cookies) y RLS estricto (`is_corrala_admin()`).
6. **SEO Local Nativo** — JSON-LD (`BarOrPub`) en el layout raíz, metadatos Open Graph y `robots.ts` bloqueando `/admin` y `/api/`.

---

## 2. Diagrama de Arquitectura Actual

```text
┌───────────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                           │
│           Next.js 16 (App Router) · Tailwind v4 · Lucide          │
│                   Desplegado en Vercel (Tier Free)                │
│                                                                   │
│  ┌───────┐ ┌───────┐ ┌─────────┐ ┌────────┐ ┌──────────┐ ┌──────┐│
│  │ Home  │ │ Carta │ │ Eventos │ │ Grupos │ │ Contacto │ │/admin││
│  └───┬───┘ └───┬───┘ └────┬────┘ └───┬────┘ └────┬─────┘ └──┬───┘│
└──────┼─────────┼──────────┼──────────┼───────────┼──────────┼────┘
       │         │          │          │           │          │
       └─────────┴──────────┘          └─────┬─────┘          │
                  │                          │                │
       ┌──────────▼──────────┐    ┌──────────▼─────────┐      │
       │   CmsContentProvider│    │ POST /api/booking  │      │
       │  (cacheTag + fallback│   │  (SSR Proxy + bot  │      │
       │    a MockProvider)  │    │  honeypot + auth)  │      │
       └──────────┬──────────┘    └──────────┬─────────┘      │
                  │                          │                │
                  ▼                          ▼                ▼
       ┌──────────────────────┐   ┌───────────────────────────────┐
       │   Supabase Postgres  │◄──┤        n8n (carpeta           │
       │  • venue_info        │   │         LaCorrala)            │
       │  • menu_categories   │   │  • WF-01A: Booking Request    │
       │  • menu_items        │   │  • WF-01B: Telegram Action    │
       │  • events            │   │  • WF-03:  Review Follow-up   │
       │  • bookings (RLS)    │   │  • Canales: Telegram + Gmail  │
       └──────────────────────┘   └───────────────────────────────┘
```

---

## 3. Estado del Proyecto por Fases

### ✅ FASE 0 — Arquitectura y Base Técnica (Completada)
- [x] Definición de principios, capas y modelo de datos (`ARCHITECTURE_CORRALA.md`).
- [x] Skill visual de marca (`skill-corrala-ui-builder.md`).
- [x] Reglas de seguridad: cero secretos en Git (`.gitignore` cubre `.env*`, `_reference/`, `DatosImportantes.txt`).

### ✅ FASE 1 — Prototipo UI & Dirección Visual (Completada)
- [x] Proyecto Next.js 16 + TypeScript + Tailwind CSS v4 + Lucide React.
- [x] Design tokens dark cálido (`#16110e`, `#1f1814`, `#f3ede2`, `#c68b59`) y tipografías locales (`Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`).
- [x] Integración de la referencia visual editorial (`corrala-hero.png`, `corrala-detail.png`, `corrala-celebration.png`, animaciones sutiles, sello de Alcalá, tarjetas de eventos estilo entrada).
- [x] Tipos de dominio (`Menu.ts`, `Event.ts`, `Booking.ts`, `Venue.ts`) y `MockContentProvider`.
- [x] Pantallas públicas: Home (`/`), Carta interactiva (`/carta` con pestañas y filtros Vegano / Sin gluten / 0,0%), Eventos (`/eventos` con filtro por formato).
- [x] Navegación mobile-first (`390px`), `SiteHeader`, `SiteFooter` y `StickyMobileBar`.

### ✅ FASE 2 — Formularios, Supabase CMS & Automatización n8n (Completada)
- [x] Páginas `/grupos`, `/contacto`, `/legal/aviso-legal` y `/legal/privacidad`.
- [x] `BookingForm` (email obligatorio, sin selector de zona preferida por petición del local) y `GroupInquiryForm`, ambos con honeypot anti-spam y estados `idle` / `sending` / `success` / `error`.
- [x] Proxy SSR seguro `POST /api/booking` con validación en servidor, timeout de `10 s` y cabecera `X-Webhook-Secret`.
- [x] Proyecto Supabase dedicado (`la-corrala-escondida`) con migración `001_initial_schema.sql` (`venue_info`, `menu_categories`, `menu_items`, `events`, `bookings`) + RLS + `GRANT`.
- [x] `CmsContentProvider` conectado a Supabase con `cacheTag('corrala-content')` y fallback a `MockContentProvider`.
- [x] **n8n `WF-01A` (`La Corrala — WF-01 Booking Request`, ID `YMqCn1hoCy4mkRlk`):** normaliza teléfono (`+34`), guarda en `bookings` (`pending`), envía email de acuse por Gmail y notifica a `@corralabot` en Telegram con botones `✅ Confirmar` / `❌ Rechazar` (sin pie de n8n).
- [x] **n8n `WF-01B` (`La Corrala — WF-01B Telegram Action`, ID `MaJIRB8HcEqzeiiE`):** procesa el clic de Telegram, responde al callback, actualiza `bookings` (`confirmed`/`rejected`, `decided_by`, `decided_at`), edita el mensaje quitando botones y envía email final HTML al cliente.
- [x] **n8n `WF-03` (`La Corrala — WF-03 Review Follow-up`, ID `PcyAmGSx0n3G42hQ`):** tarea diaria a las 11:00 h (`Europe/Madrid`) que busca reservas `confirmed` con `booking_date <= ayer`, `review_sent_at IS NULL` y email válido, envía invitación a reseñar en Google Maps y actualiza `review_sent_at`.
- [x] Datos reales del local actualizados (`+34 603 39 48 65` y `https://maps.app.goo.gl/WcZMiGyF39Uib8ha6`).

### ✅ FASE 3 — Despliegue en la Nube & Panel `/admin` MVP (Completada)
- [x] Repositorio en GitHub (`main`) conectado a Vercel (`https://la-corrala-escondida.vercel.app`) con variables de entorno configuradas.
- [x] Migración `002_admin_rls.sql` con función `public.is_corrala_admin()` y políticas RLS de escritura solo para administradores autorizados.
- [x] `src/app/robots.ts` bloqueando `/admin` y `/api/`.
- [x] Autenticación `/admin/login` y endpoints protegidos (`/api/admin/login`, `/logout`, `/data`, `/menu`, `/events`) con cookies `HttpOnly` y `revalidateTag('corrala-content', 'max')` en cada cambio.
- [x] Panel `/admin` mobile-first con 3 pestañas:
  - **Carta:** toggle rápido `Disponible / Agotado`, crear, editar y eliminar platos.
  - **Eventos:** crear, editar y eliminar eventos, precio, estado y enlace de entradas.
  - **Reservas:** solo lectura con filtros `Pendientes`, `Hoy`, `Confirmadas` y `Todas`.

---

### ⏳ FASE 4 — Paso a Producción Definitiva (Pendiente — cuando se apruebe la inversión)
- [ ] Revisión final y validación visual/funcional por la dueña del local.
- [ ] Añadir el email de la dueña en `is_corrala_admin()` (`002_admin_rls.sql`) y crear su usuario en Supabase Auth.
- [ ] Contratar dominio propio (`lacorralaescondida.es`) y email profesional.
- [ ] Sustituir el remitente `Gmail account` en `WF-01A`, `WF-01B` y `WF-03` por **Resend / Brevo** con dominio verificado (SPF/DKIM/DMARC).
- [ ] Sustituir la URL de Google Maps en `WF-03` por el enlace directo de 5 estrellas de *Google Business Profile* (`https://g.page/r/.../review`).
- [ ] Sustituir el grupo de Telegram de pruebas por el **grupo real del equipo** de La Corrala (y actualizar `chatId` en `WF-01A`).
- [ ] Rellenar datos fiscales reales en `/legal/aviso-legal` y `/legal/privacidad`.
- [ ] Actualizar la carta, precios, horarios y fotografías reales del local en Supabase / `/admin`.
- [ ] *(Opcional)* Migrar hosting de Vercel a Contabo + Dokploy (Traefik SSL) si el proyecto lo requiere.

---

### 🚀 Posibles Mejoras a Futuro (Backlog)
- **Automatización & Operaciones:**
  - **WF-02 (`events-sync`):** webhook de Supabase → revalidación instantánea (`POST /api/revalidate`) si se editan datos directamente desde el Table Editor de Supabase.
  - **Notificaciones por WhatsApp:** integrar `Evolution API` o WhatsApp Cloud API como alternativa/complemento al email para confirmación y reseñas.
  - **Recordatorio pre-visita:** mensaje automático 3–4 h antes de una reserva confirmada con enlace de cancelación/modificación.
  - **Keep-alive automático en Supabase:** ping semanal desde n8n para evitar la pausa automática del tier gratuito si hubiese semanas sin tráfico.
  - **Alertas de error en n8n:** `Error Trigger` conectado a Telegram para avisar si falla algún workflow.
- **Panel `/admin` v2:**
  - Edición de `venue_info` (horarios, teléfono, texto de historia y aviso de cierre por vacaciones) desde el panel.
  - Gestión de `menu_categories` (reordenar, añadir, renombrar) y edición de alérgenos por checkboxes.
  - Acciones rápidas `Confirmar / Rechazar` también desde `/admin` (además de Telegram).
  - Subida optimizada de imágenes (Supabase Storage → WebP) para carteles de eventos y galería.
- **Web, Marketing & SEO:**
  - `sitemap.xml` dinámico (`src/app/sitemap.ts`) y metadatos `openGraph.images` por ruta.
  - Analítica sin cookies (**Umami** o **Plausible** / Vercel Analytics).
  - Idioma inglés (`/en`) para turistas en Alcalá de Henares.
  - Integración de **venta de entradas online** (Stripe Checkout / Entradium) para monólogos, magia y catas.
  - Limpieza menor pendiente: eliminar prop `whatsappUrl` sin usar en `SiteHeader.tsx` (único warning de ESLint).

---

## 4. Estructura de Rutas y Archivos Clave

```text
src/
├── app/
│   ├── page.tsx                    ← Home (Hero, La Casa, Carta preview, Agenda, Grupos)
│   ├── carta/page.tsx              ← Carta digital completa con filtros
│   ├── eventos/page.tsx            ← Agenda cultural filtrable
│   ├── grupos/page.tsx             ← Celebraciones y eventos privados
│   ├── contacto/page.tsx           ← Reservas, mapa, teléfono y horarios
│   ├── admin/
│   │   ├── page.tsx                ← Panel de gestión (Carta, Eventos, Reservas)
│   │   └── login/page.tsx          ← Login con Supabase Auth
│   ├── legal/
│   │   ├── aviso-legal/page.tsx
│   │   └── privacidad/page.tsx
│   ├── robots.ts                   ← Disallow: /admin, /api/
│   └── api/
│       ├── booking/route.ts        ← Proxy SSR seguro hacia n8n WF-01A
│       └── admin/                  ← login, logout, data, menu, events
├── components/                     ← UI modular (ui/, home/, carta/, eventos/, grupos/, admin/)
├── domain/types/                   ← Menu.ts, Event.ts, Booking.ts, Venue.ts
└── lib/
    ├── content/                    ← ContentProvider, CmsContentProvider, MockContentProvider
    ├── admin/auth.ts               ← Validación de sesión Supabase Auth (HttpOnly)
    └── format.ts                   ← Formato monetario es-ES y fechas de eventos
supabase/migrations/
├── 001_initial_schema.sql          ← Tablas, RLS público, GRANT y seed inicial
└── 002_admin_rls.sql               ← Función is_corrala_admin() y políticas de admin
```

---

## 5. Variables de Entorno (sin valores reales)

Ver [`.env.example`](.env.example). Configurar en `.env.local` (desarrollo) y en Vercel / Dokploy (producción):

| Variable | Uso |
| :--- | :--- |
| `SUPABASE_URL` | URL del proyecto Supabase (`la-corrala-escondida`) |
| `SUPABASE_PUBLISHABLE_KEY` | Clave pública/publishable para lectura RLS y Auth |
| `N8N_BOOKING_WEBHOOK_URL` | URL del webhook de entrada de `WF-01A` |
| `N8N_WEBHOOK_SECRET` | Secreto compartido en cabecera `X-Webhook-Secret` |
