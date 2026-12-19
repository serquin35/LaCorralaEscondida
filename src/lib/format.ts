/**
 * Formatea un importe numérico al estándar español: "12,50 €"
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Devuelve día numérico, mes abreviado y día de la semana en español
 * para los bloques tipográficos estilo cartel de /eventos.
 */
export function formatEventDateParts(dateISO: string): {
  day: string;
  month: string;
  weekday: string;
  fullDate: string;
} {
  const date = new Date(`${dateISO}T12:00:00`);
  const day = new Intl.DateTimeFormat('es-ES', { day: '2-digit' }).format(date);
  const month = new Intl.DateTimeFormat('es-ES', { month: 'short' })
    .format(date)
    .replace('.', '')
    .toUpperCase();
  const weekday = new Intl.DateTimeFormat('es-ES', { weekday: 'long' }).format(date);
  const fullDate = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);

  return {
    day,
    month,
    weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
    fullDate: fullDate.charAt(0).toUpperCase() + fullDate.slice(1),
  };
}
