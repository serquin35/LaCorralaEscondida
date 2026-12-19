# ARCHITECTURE — LA CORRALA ESCONDIDA

> **Versión:** 1.0  
> **Fecha:** 18 Diciembre 2026  
> **Estado:** FASE 0 — Arquitectura  
> **Ubicación física:** Calle Damas 9, Alcalá de Henares, Madrid  
> **Autor:** Antigravity (generado a partir de Master Plan)

---

## 1. Principios Arquitectónicos

1. **Performance-First & Mobile-First** — El 85%+ del tráfico llega desde móvil (Google Maps / Instagram). HTML estático ultrarrápido y cero JS innecesario.
2. **UI Tonta (Presentational)** — Los componentes solo renderizan datos. Zero lógica de reservas, validación compleja o llamadas directas a proveedores externos desde el cliente.
3. **Contenido Desacoplado (Headless)** — La carta digital, precios, horarios y agenda de eventos NUNCA están hardcodeados en el código; provienen de una capa de datos editable por la dueña sin tocar Git.
4. **Automatización Asíncrona en n8n** — Toda interacción con impacto operativo (reservas, eventos privados, contacto, solicitud de reseñas) se procesa vía webhooks seguros de n8n.
5. **SEO Local Nativo** — Datos estructurados Schema.org (BarOrPub / Restaurant) en el `<head>`, metadatos Open Graph por ruta y sitemap automático.
6. **Cambios Atómicos** — Un cambio = un componente/módulo = una verificación visual en móvil y escritorio.

---

## 2. Diagrama de Arquitectura General

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                       │
│              Astro / Next.js App Router · Tailwind CSS      │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐ │
│  │   Home   │  │  Carta   │  │ Eventos  │  │  Reservas &  │ │
│  │  (Hero)  │  │ Digital  │  │ & Ocio   │  │  Contacto    │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └──────┬───────┘ │
└───────┼─────────────┼─────────────┼───────────────┼─────────┘
        │             │             │               │
        └─────────────┴─────────────┴───────────────┘
                          │
                ┌─────────▼──────────┐
                │   CONTENT / DATA   │
                │ Layer (Read-Only)  │
                │  CMS / JSON Cache  │
                └─────────┬──────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
┌───────▼──────────┐  ┌───▼────────────────┐
│  INFRASTRUCTURE  │  │  AUTOMATION LAYER  │
│ Contabo + Dokploy│  │   n8n Workflows    │
│   Traefik SSL    │  │  WF-01: Reservas   │
│ Umami Analytics  │  │  WF-02: Eventos    │
└──────────────────┘  │  WF-03: Reseñas    │
                      └────────────────────┘
```

---

## 3. Descripción de Capas

### 3.1 Presentation Layer (UI)

**Responsabilidades:**
- Renderizar la atmósfera rústica y cálida del local (madera antigua, iluminación tenue, coctelería).
- Mostrar la carta digital filtrable por categorías y alérgenos.
- Mostrar la agenda de eventos (monólogos, magia, música en directo) y enlazar a entradas/reservas.
- Recoger solicitudes de reserva/grupos y mostrar estados claros: Idle / Sending / Success / Error.

**Prohibiciones:**
- ❌ No hardcodear precios, platos ni horarios dentro de componentes JSX/Astro.
- ❌ No usar PDFs embebidos para la carta digital.
- ❌ No exponer URLs privadas de webhooks ni tokens de n8n en el código cliente (`use client` / `<script>`).

**Tecnología:** Next.js 14+ (App Router) o Astro, TypeScript, Tailwind CSS, Lucide React.

**Estructura de rutas (`src/app/` o `src/pages/`):**

```
/                         ← Home (Hero atmosférico, historia breve, destacados, CTA reservar)
/carta                    ← Carta digital interactiva (Tapas, Raciones, Burgers, Coctelería, Vinos, Alérgenos)
/eventos                  ← Agenda de ocio (monólogos, magia, música, bingos musicales)
/grupos                   ← Eventos privados, cumpleaños y celebraciones
/contacto                 ← Ubicación (Calle Damas 9), horarios, mapa, teléfono/WhatsApp
/legal/aviso-legal        ← Aviso legal (datos fiscales)
/legal/privacidad         ← Política de privacidad (RGPD formularios)
/api/booking/route.ts     ← Proxy SSR seguro hacia Webhook n8n (Header Auth)
```

### 3.2 Content & Data Layer

**Responsabilidades:**
- Proveer los datos tipados (`MenuItem`, `MenuCategory`, `EventItem`, `OpeningHours`) a la UI.
- Desacoplar el origen real (Mock JSON en FASE 1, CMS Directus/PocketBase o Google Sheets/Baserow en FASE 2).

**Estructura (`src/data/` o `src/lib/content/`):**

```
src/domain/types/
  Menu.ts                 ← MenuItem, Category, Allergen
  Event.ts                ← EventItem, TicketStatus
  Booking.ts              ← BookingRequest, GroupInquiry

src/lib/content/
  ContentProvider.interface.ts
  MockContentProvider.ts  ← FASE 1 (datos de prototipo)
  CmsContentProvider.ts   ← FASE 2 (producción)
```

### 3.3 Automation Layer (n8n en Contabo + Dokploy)

**Workflows previstos:**
- **WF-01 (booking-request):** Recibe POST desde `/api/booking`. Valida datos, guarda registro (Sheet/DB), envía confirmación automática al cliente (Email/WhatsApp) y avisa al canal de Telegram/WhatsApp del local con botones Confirmar / Rechazar.
- **WF-02 (events-sync):** Cuando se da de alta o modifica un evento en el CMS/Google Calendar, dispara un rebuild/revalidación en Dokploy para actualizar `/eventos`.
- **WF-03 (review-followup):** 24 h después de una reserva confirmada, envía mensaje agradeciendo la visita con enlace directo a reseña de Google Maps.

**Regla de seguridad:** Toda comunicación web → n8n pasa por `/api/booking` (server-side) con Header Auth (`X-Webhook-Secret`).

---

## 4. Despliegue y Entornos (Contabo + Dokploy)

| Entorno     | Rama Git | Subdominio / URL                    | Comportamiento                                              |
|-------------|----------|-------------------------------------|-------------------------------------------------------------|
| STAGING     | `dev`    | staging.lacorralaescondida.es       | Datos de prueba, banner opcional de revisión para la dueña  |
| PRODUCTION  | `main`   | lacorralaescondida.es               | SSL automático Let's Encrypt (Traefik), analítica Umami/Plausible sin cookies invasivas |

---

## 5. SEO Local & Legal (España)

- **Schema.org JSON-LD** en el layout raíz (`BarOrPub`, address: C/ Damas 9, 28801 Alcalá de Henares, `openingHoursSpecification`, `hasMenu`).
- **Imágenes:** Formato WebP/AVIF, `loading="lazy"` (excepto imagen Hero con `priority` / `fetchpriority="high"`).
- **Optimización de conversión:** Botón flotante discreto en móvil para **Reservar** / **WhatsApp** cuando el usuario hace scroll pasado el Hero.

---

*Documento generado durante FASE 0. Validar antes de iniciar FASE 1 (Prototipo UI).*
