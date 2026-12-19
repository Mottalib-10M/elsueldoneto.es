/**
 * Spanish number and currency formatting utilities.
 * Uses comma as decimal separator, dot as thousands separator.
 * Currency symbol after number: 1.234,56 €
 */

// Langue des nombres : les calculateurs appellent setFormatLocale(lang) en tête de rendu (page /en/ :
// « €1,234 », « 15.4% »). Le rendu d'un composant est synchrone ; l'espagnol revient à la micro-tâche
// suivante, sinon l'anglais fuirait sur la page espagnole construite ensuite.
let loc: 'es-ES' | 'en-GB' = 'es-ES';
export function setFormatLocale(lang?: string): void {
  loc = lang === 'en' ? 'en-GB' : 'es-ES';
  if (loc !== 'es-ES') queueMicrotask(() => { loc = 'es-ES'; });
}
const cache = new Map<string, Intl.NumberFormat>();
const nf = (key: string, opts: Intl.NumberFormatOptions) => {
  const k = loc + key;
  let f = cache.get(k);
  if (!f) { f = new Intl.NumberFormat(loc, opts); cache.set(k, f); }
  return f;
};
const euroFormatter = { format: (x: number) => nf('eur', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(x) };
const euroFormatterNoDecimals = euroFormatter;
const numberFormatter = { format: (x: number) => nf('num', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(x) };
const percentFormatter = { format: (x: number) => nf('pct', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x) };

export function formatEuros(amount: number): string {
  return euroFormatter.format(amount);
}

/** Importe al céntimo (tarifas por hora: « 13,25 € » no puede leerse « 13 € »). */
export function formatEurosCent(amount: number): string {
  return nf('eur2', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
}

export function formatEurosRound(amount: number): string {
  return euroFormatterNoDecimals.format(amount);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatPercent(value: number): string {
  return percentFormatter.format(value);
}

export function formatPercentFromRate(rate: number): string {
  return percentFormatter.format(rate / 100);
}

export function formatEurosPerMonth(annualAmount: number, pagas: 12 | 14 = 14): string {
  return formatEuros(annualAmount / pagas);
}
