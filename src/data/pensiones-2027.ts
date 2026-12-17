/**
 * Pensiones 2027 (leído en el BOE el 2026-12-17) : Real Decreto-ley 46/2026, de 15 de diciembre,
 * BOE núm. 302 de 16-12-2026 (BOE-A-2026-26373), con efectos desde el 1 de enero de 2027.
 * - Art. 1 : pensión máxima 3.481,00 €/mes, 48.734,00 €/año.
 * - Art. 2.1 : revalorización general del 3,5 % (media del IPC interanual de diciembre de 2025 a noviembre de 2026).
 * - Art. 2.5 : pensión no contributiva 10.045,00 €/año.
 * - Anexo I : cuantías mínimas y límite de ingresos para el complemento a mínimos.
 * - Art. 3.1 : tope máximo de cotización según la disposición transitoria 38.ª LGSS (revalorización + 1,2 puntos).
 */
export const fuentePensiones2027 = 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-26373';

export const pensiones2027 = {
  revalorizacion: 0.035,
  pensionMaximaMensual: 3481,
  pensionMaximaAnual: 48734,
  pensionNoContributivaAnual: 10045,
  minimasAnuales: {
    '65': { conyugeACargo: 20088.6, unipersonal: 14266, conyugeNoACargo: 13542.2 },
    menor65: { conyugeACargo: 20088.6, unipersonal: 13347.6, conyugeNoACargo: 12615.4 },
  },
  limiteIngresosMinimos: { sinConyuge: 9773, conConyuge: 11399 },
  // DT 38.ª LGSS : el tope máximo sube la revalorización de las pensiones más 1,2 puntos.
  subidaBaseMaxima: 0.035 + 0.012,
};
