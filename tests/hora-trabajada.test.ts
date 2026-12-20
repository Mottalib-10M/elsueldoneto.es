import { describe, it, expect } from 'vitest';
import { calcularTarifaHora, jornadaValida, horasConvenioValidas } from '../src/lib/finanz-engine';
import { calcularSueldoNeto, situacionFamiliarDefecto } from '../src/lib/irpf-engine';

describe('precio por hora trabajada', () => {
  it('40 h, 5 semanas, 14 festivos: 1.768 h; 36 h: 1.591,2 h; 37,5 h: 1.657,5 h', () => {
    expect(calcularTarifaHora(30000, 40, 5, 14).horasAnuales).toBeCloseTo(1768, 6);
    expect(calcularTarifaHora(30000, 36, 5, 14).horasAnuales).toBeCloseTo(1591.2, 6);
    expect(calcularTarifaHora(30000, 37.5, 5, 14).horasAnuales).toBeCloseTo(1657.5, 6);
    expect(calcularTarifaHora(30000, 40, 5, 14).tarifaBruta).toBeCloseTo(16.97, 2);
  });
  it('hora neta = neto anual / horas, igual en 12 que en 14 pagas (sin × 14/12)', () => {
    const n14 = calcularSueldoNeto(30000, 'MD', situacionFamiliarDefecto, 14).netoAnual;
    const n12 = calcularSueldoNeto(30000, 'MD', situacionFamiliarDefecto, 12).netoAnual;
    expect(n14).toBeCloseTo(n12, 6);
    expect(n14 / calcularTarifaHora(30000, 40, 5, 14).horasAnuales).toBeCloseTo(13.25, 2);
    expect(n14 / calcularTarifaHora(30000, 36, 5, 14).horasAnuales).toBeCloseTo(14.72, 2);
  });
  it('0 horas, campo vacío, 51-52 semanas de vacaciones: no válido', () => {
    expect(jornadaValida(40, 5, 14)).toBe(true);
    expect(jornadaValida(0, 5, 14)).toBe(false);
    expect(jornadaValida(NaN, 5, 14)).toBe(false);
    expect(jornadaValida(40, 51, 14)).toBe(false);
    expect(jornadaValida(40, 52, 14)).toBe(false);
    expect(jornadaValida(40, 5, 21)).toBe(false);
  });
  it('jornada anual de convenio: se usa tal cual, sin restar otra vez vacaciones ni festivos', () => {
    // 28.000 € y 1.750 h de convenio: 16,00 €/h, sean cuales sean las semanas de vacaciones indicadas.
    expect(calcularTarifaHora(28000, 40, 5, 14, 1750).tarifaBruta).toBeCloseTo(16, 10);
    expect(calcularTarifaHora(28000, 40, 10, 20, 1750).horasAnuales).toBe(1750);
    // Neto anual fijo de 24.000 € y 1.600 h: 15,00 €/h (el número de pagas no interviene).
    expect(calcularTarifaHora(24000, 40, 5, 14, 1600).tarifaBruta).toBeCloseTo(15, 10);
    expect(horasConvenioValidas(1750)).toBe(true);
    expect(horasConvenioValidas(0)).toBe(false);
    expect(horasConvenioValidas(-5)).toBe(false);
    expect(horasConvenioValidas(NaN)).toBe(false);
    expect(horasConvenioValidas(9000)).toBe(false);
  });
  it('toda jornada admitida da un resultado finito y hora neta × horas = neto anual', () => {
    for (const ccaa of ['MD', 'CT', 'AN', 'PV'] as const) {
      const neto = calcularSueldoNeto(30000, ccaa, situacionFamiliarDefecto, 14).netoAnual;
      expect(calcularSueldoNeto(30000, ccaa, situacionFamiliarDefecto, 12).netoAnual).toBeCloseTo(neto, 6);
      for (const horas of [1, 20, 36, 37.5, 40, 60]) for (const vac of [0, 5, 10]) for (const fest of [0, 14, 20]) {
        expect(jornadaValida(horas, vac, fest)).toBe(true);
        const t = calcularTarifaHora(30000, horas, vac, fest);
        expect(Number.isFinite(t.tarifaBruta) && t.horasAnuales > 0).toBe(true);
        expect((neto / t.horasAnuales) * t.horasAnuales).toBeCloseTo(neto, 6);
      }
    }
    // Media jornada con el salario prorrateado: la hora vale lo mismo que a jornada completa.
    expect(calcularTarifaHora(15000, 20, 5, 14).tarifaBruta).toBeCloseTo(calcularTarifaHora(30000, 40, 5, 14).tarifaBruta, 10);
    expect(jornadaValida(-40, 5, 14)).toBe(false);
    expect(jornadaValida(40, -1, 14)).toBe(false);
  });
});
