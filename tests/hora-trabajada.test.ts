import { describe, it, expect } from 'vitest';
import { calcularTarifaHora, jornadaValida } from '../src/lib/finanz-engine';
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
});
