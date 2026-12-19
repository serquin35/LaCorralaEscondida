---
name: skill-corrala-ui-builder
description: >
  Skill maestra para construir y mantener la UI de "La Corrala Escondida"
  (bar restaurante rústico y coctelería en Alcalá de Henares). Define los
  tokens de diseño, la atmósfera visual (madera antigua, luz cálida, ámbar),
  las tipografías y las reglas de composición de componentes en TODAS las pantallas.
version: "1.0.0"
stack:
  - Next.js 14 / Astro
  - Tailwind CSS v3
  - Lucide Icons
---

# Skill: La Corrala Escondida — UI Builder

## 1. Dirección Estética (Atmósfera del Local)

El sitio web debe transmitir la sensación física de entrar a **La Corrala Escondida**: madera antigua oscurecida por el tiempo, piedra vista, iluminación cálida de tungsteno/velas, olor a madera y cócteles de autor en una corrala histórica de Alcalá de Henares.

- **Modo:** DARK cálido exclusivo (carbón-nogal, nunca negro puro `#000000`).
- **Sensación:** Acogedor, auténtico, artesanal, nocturno y con carácter — NO minimalista frío ni aspecto de franquicia.
- **Imágenes:** Siempre luz cálida, tonos ámbar/tierra, profundidad de campo corta. Evitar fotos con flash frío o fondos blancos de stock.

---

## 2. Design Tokens (CSS Variables en `globals.css`)

### 2.1 Tipografías

| Rol              | Familia                              | Uso                                              |
|------------------|--------------------------------------|--------------------------------------------------|
| Display / Serif  | Cormorant Garamond o Playfair Display| Titulares Hero, nombres de secciones, citas del local |
| Sans             | Plus Jakarta Sans o DM Sans          | Textos de carta, descripciones, botones, navegación |
| Mono / Precios   | JetBrains Mono o `tabular-nums` en Sans | Precios de carta (`12,50 €`), fechas de eventos |

### 2.2 Paleta de Colores (Madera Antigua, Ámbar y Pergamino)

```css
--background:        #16110e   /* Nogal carbón profundo (fondo principal) */
--card:              #1f1814   /* Madera oscura (tarjetas y secciones) */
--popover:           #281f1a   /* Menús flotantes / modales */
--foreground:        #f3ede2   /* Crema pergamino (texto principal) */
--muted-foreground:  #b5a694   /* Lino tostado (descripciones, notas) */
--primary:           #c68b59   /* Ámbar / Cobre envejecido (CTAs principales) */
--primary-foreground:#16110e   /* Texto oscuro sobre ámbar */
--secondary:         #2e241e   /* Superficie secundaria / pestañas activas */
--muted:             #241c17   /* Fondos sutiles */
--accent:            #5c6b4f   /* Verde oliva oscuro (detalles veganos/etiquetas) */
--warning:           #e09f56   /* Aviso "Últimas entradas" / "Pocas plazas" */
--destructive:       #b85042   /* Terracota oscuro (agotado / error) */
--border:            #f3ede21a /* Bordes sutiles (10% crema cálida) */
--input:             #f3ede224 /* Bordes de input (14% crema cálida) */
--ring:              #c68b5980 /* Focus ring ámbar */
--radius:            0.75rem
```

---

## 3. Reglas de Layout

### 3.1 Wrapper de página

```
mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-8 md:px-8 md:py-16
```

### 3.2 Cards (Carta / Eventos)

```
rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40 md:p-6
```

### 3.3 Navegación y Hero

- Header transparente sobre el Hero que pasa a `bg-background/90 backdrop-blur-md border-b border-border` al hacer scroll.
- Hero a pantalla completa (`min-h-[85svh]`) con overlay degradado cálido (`from-background via-background/60 to-transparent`) para garantizar contraste `>= 4.5:1` en el titular.

### 3.4 Formato de precios y fechas

- Formato monetario `es-ES`: `12,50 €` (coma decimal, espacio antes de `€`, clase `tabular-nums`).
- Alérgenos mostrados con iconos discretos de Lucide + `aria-label` / tooltip, nunca con cajas estridentes.

---

## 4. Componentes UI Base (`src/components/ui/`)

| Componente          | Descripción                                                                 |
|---------------------|-----------------------------------------------------------------------------|
| `HeroSection`       | Imagen atmosférica a sangre + titular serif + doble CTA (`Reservar mesa` / `Ver carta`) |
| `MenuCategoryTabs`  | Pestañas horizontales con scroll suave en móvil para filtrar la carta       |
| `MenuItemCard`      | Nombre, descripción breve, precio `tabular-nums`, badges de alérgenos/vegano |
| `EventCard`         | Fecha destacada (bloque tipográfico estilo cartel), título (magia/monólogo/música), hora, precio/estado y botón de entrada/reserva |
| `BookingForm`       | Formulario limpio (personas, fecha, hora, nombre, teléfono, notas) conectado a `/api/booking` |
| `StickyMobileBar`   | Barra inferior fija solo en móvil (`md:hidden`) con accesos rápidos a `Carta` y `Reservar` |
| `SectionHeading`    | Eyebrow en mayúsculas `tracking-widest` color `primary` + título serif grande |

---

## 5. Reglas Críticas

- **Mobile-First real:** Probar cada sección primero en `390px` de ancho antes de `lg:` / `xl:`.
- **Contraste:** El texto `foreground` sobre `background` y `card` debe mantener legibilidad impecable con poca luz (la gente lee la carta dentro del bar a oscuras).
- **Zero datos hardcodeados:** Todo texto de carta, precios y eventos se importa desde `src/lib/content/`.
- **Accesibilidad:** `aria-label` en botones de solo icono, `alt` descriptivos en fotos reales, navegación por teclado en pestañas de la carta.
- **Iconografía:** Solo Lucide React. Prohibido mezclar librerías de iconos.

---
