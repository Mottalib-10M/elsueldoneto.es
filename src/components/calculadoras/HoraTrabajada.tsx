import BarraResultado from '../ui/BarraResultado';
import { dec } from '../../lib/dec';
import { useState, useMemo } from 'react';
import { calcularTarifaHora, jornadaValida } from '../../lib/finanz-engine';
import { calcularSueldoNeto, situacionFamiliarDefecto } from '../../lib/irpf-engine';
import { formatEuros, formatEurosCent, setFormatLocale } from '../../lib/format-es';
import CampoSalario from '../ui/CampoSalario';
import CampoEntrada from '../ui/CampoEntrada';

interface HoraTrabajadaProps {
  lang?: 'es' | 'en';
}

export default function HoraTrabajada({ lang = 'es' }: HoraTrabajadaProps) {
  setFormatLocale(lang);
  const l = lang === 'en';
  const [brutoAnual, setBrutoAnual] = useState('30000');
  const [horas, setHoras] = useState('40');
  const [vacaciones, setVacaciones] = useState('5');
  const [festivos, setFestivos] = useState('14');

  const brutoNum = Number(brutoAnual) || 0;
  // Campo vacío o fuera de límites: aviso en lugar de un valor de sustitución silencioso.
  const num = (s: string) => (s.trim() === '' ? NaN : Number(s));
  const horasNum = num(horas);
  const vacNum = num(vacaciones);
  const festNum = num(festivos);
  const valido = jornadaValida(horasNum, vacNum, festNum);

  const resultado = useMemo(() => {
    const tarifa = calcularTarifaHora(brutoNum, horasNum, vacNum, festNum);
    const neto = calcularSueldoNeto(brutoNum, 'MD', situacionFamiliarDefecto, 14);

    return {
      ...tarifa,
      // netoAnual ya es anual (bruto − SS − IRPF): se divide tal cual entre las horas del año.
      tarifaNeta: neto.netoAnual / tarifa.horasAnuales,
      netoAnual: neto.netoAnual,
      brutoMensual: brutoNum / 14,
      netoMensual: neto.netoMensual,
    };
  }, [brutoNum, horasNum, vacNum, festNum]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
      <div className="space-y-6">
      <CampoSalario id="ht-bruto" label={l ? 'Gross salary' : 'Salario bruto'} value={brutoAnual} onChange={setBrutoAnual} min={0} max={300000} step="any" divisor={14} lang={lang} />

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-2">
        <CampoEntrada lang={lang} id="ht-horas" label={l ? 'Hours/week' : 'Horas/semana'} value={horas} onChange={setHoras} min={1} max={60} step={1} suffix={l ? 'h/week' : 'h/semana'} />
        <CampoEntrada lang={lang} id="ht-vacaciones" label={l ? 'Weeks of vacation' : 'Semanas vacaciones'} value={vacaciones} onChange={setVacaciones} min={0} max={10} step={1} suffix={l ? 'weeks' : 'semanas'} />
        <CampoEntrada lang={lang} id="ht-festivos" label={l ? 'Public holidays/year' : 'Días festivos/año'} value={festivos} onChange={setFestivos} min={0} max={20} step={1} suffix={l ? 'days' : 'días'} />
      </div>

      </div>
      <div data-resultat className="space-y-6">
        <BarraResultado />
      {!valido ? (
        <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-200">
          {l
            ? 'Enter between 1 and 60 hours per week, 0 to 10 weeks of vacation and 0 to 20 public holidays to see your hourly rate.'
            : 'Introduce entre 1 y 60 horas por semana, de 0 a 10 semanas de vacaciones y de 0 a 20 días festivos para ver tu precio por hora.'}
        </p>
      ) : (<>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 p-6 text-center dark:from-blue-900/30 dark:to-blue-900/10">
          <p data-cle-label className="text-sm font-medium text-blue-600 dark:text-blue-400">{l ? 'Gross hourly rate' : 'Hora bruta'}</p>
          <p data-cle className="mt-1 text-4xl font-bold text-blue-700 dark:text-blue-300">{formatEurosCent(resultado.tarifaBruta)}</p>
          <p className="mt-1 text-xs text-blue-600 dark:text-blue-400">/{l ? 'hour worked' : 'hora trabajada'}</p>
        </div>
        <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 text-center dark:from-emerald-900/30 dark:to-emerald-900/10">
          <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{l ? 'Net hourly rate (approx.)' : 'Hora neta (aprox.)'}</p>
          <p className="mt-1 text-4xl font-bold text-emerald-700 dark:text-emerald-300">{formatEurosCent(resultado.tarifaNeta)}</p>
          <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">/{l ? 'hour worked (Madrid, single)' : 'hora trabajada (Madrid, soltero)'}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-600">
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="px-4 py-2 text-gray-600 dark:text-gray-300">{l ? 'Annual gross salary' : 'Salario bruto anual'}</td>
              <td className="px-4 py-2 text-right tabular-nums font-medium">{formatEuros(brutoNum)}</td>
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="px-4 py-2 text-gray-600 dark:text-gray-300">{l ? 'Hours worked per year' : 'Horas trabajadas al año'}</td>
              <td className="px-4 py-2 text-right tabular-nums font-medium">{dec(resultado.horasAnuales, 0, l ? 'en-GB' : 'es-ES')} h</td>
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="px-4 py-2 text-gray-600 dark:text-gray-300">{l ? 'Gross hourly rate' : 'Tarifa hora bruta'}</td>
              <td className="px-4 py-2 text-right tabular-nums font-medium text-blue-600">{formatEurosCent(resultado.tarifaBruta)}</td>
            </tr>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              <td className="px-4 py-2 text-gray-600 dark:text-gray-300">{l ? 'Net hourly rate (approx.)' : 'Tarifa hora neta (aprox.)'}</td>
              <td className="px-4 py-2 text-right tabular-nums font-medium text-emerald-600">{formatEurosCent(resultado.tarifaNeta)}</td>
            </tr>
            <tr>
              <td className="px-4 py-2 text-gray-600 dark:text-gray-300">{l ? 'Monthly net salary (14 payments)' : 'Sueldo neto mensual (14 pagas)'}</td>
              <td className="px-4 py-2 text-right tabular-nums font-bold text-emerald-700 dark:text-emerald-400">{formatEuros(resultado.netoMensual)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      </>)}
      </div>
    </div>
  );
}
