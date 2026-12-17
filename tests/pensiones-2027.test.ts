import { describe, expect, it } from 'vitest';
import { pensiones2027 as N } from '../src/data/pensiones-2027';
import P from '../src/data/params-jubilacion-2026.json';

// RDL 46/2026 : el Ministerio anunció subidas de las mínimas y no contributivas « entre el 8,8 % y el 14,2 % ».
describe('Pensiones 2027 (Real Decreto-ley 46/2026)', () => {
  it('mínimas y no contributiva dentro del rango anunciado', () => {
    const sube = (a: number, b: number) => Math.round((b / a - 1) * 1000) / 10;
    expect(sube(P.minimasAnuales['65'].unipersonal, N.minimasAnuales['65'].unipersonal)).toBe(8.8);
    expect(sube(P.minimasAnuales['65'].conyugeACargo, N.minimasAnuales['65'].conyugeACargo)).toBe(14.2);
    expect(sube(P.pensionNoContributivaAnual, N.pensionNoContributivaAnual)).toBe(14.1);
  });
  it('máxima anual = 14 pagas y base máxima +4,7 %', () => {
    expect(N.pensionMaximaMensual * 14).toBe(N.pensionMaximaAnual);
    expect(N.subidaBaseMaxima).toBeCloseTo(0.047, 10);
  });
});
