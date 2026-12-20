import BarraResultado from '../ui/BarraResultado';
import { useState, useMemo, useEffect, useRef } from 'react';
import { calcularTarifaHora, jornadaValida, horasConvenioValidas } from '../../lib/finanz-engine';
import { calcularSueldoNeto, situacionFamiliarDefecto } from '../../lib/irpf-engine';
import { getCCAAByCodigo, type CCAACodigo } from '../../data/comunidades-autonomas';
import { formatEuros, formatEurosCent, setFormatLocale } from '../../lib/format-es';
import CampoSalario from '../ui/CampoSalario';
import CampoEntrada from '../ui/CampoEntrada';
import SelectorCCAA from '../ui/SelectorCCAA';

interface HoraTrabajadaProps {
  lang?: 'es' | 'en';
}

// Medición sin ningún dato introducido: cada señal sale una sola vez por carga de página y nunca sin acción del visitante.
const enviados = new Set<string>();
const enviar = (ev: string) => { if (enviados.has(ev)) return; enviados.add(ev); (window as { gtag?: (...a: unknown[]) => void }).gtag?.('event', ev); };

export default function HoraTrabajada({ lang = 'es' }: HoraTrabajadaProps) {
  setFormatLocale(lang);
  const l = lang === 'en';
  const [brutoAnual, setBrutoAnual] = useState('30000');
  const [horas, setHoras] = useState('40');
  const [vacaciones, setVacaciones] = useState('5');
  const [festivos, setFestivos] = useState('14');
  const [convenio, setConvenio] = useState('');
  const [ccaa, setCCAA] = useState<CCAACodigo>('MD');
  const [pagas, setPagas] = useState<12 | 14>(14);
  // El visitante ha tocado un campo (nunca en la carga ni con los valores iniciales).
  const [tocado, setTocado] = useState(false);
  const huboError = useRef(false);
  const tocar = <T,>(set: (v: T) => void) => (v: T) => { setTocado(true); set(v); };

  const brutoNum = Number(brutoAnual) || 0;
  // Campo vacío o fuera de límites: aviso en lugar de un valor de sustitución silencioso.
  const num = (s: string) => (s.trim() === '' ? NaN : Number(s));
  const horasNum = num(horas);
  const vacNum = num(vacaciones);
  const festNum = num(festivos);
  // Jornada anual de convenio: si se indica, sustituye a la estimación semanal (sin restar otra vez vacaciones ni festivos).
  const conConvenio = convenio.trim() !== '';
  const convNum = num(convenio);
  // El campo de salario es de texto: su máximo (300.000 €) se aplica aquí, no en el navegador.
  const brutoOk = brutoNum <= 300000;
  const valido = brutoOk && (conConvenio ? horasConvenioValidas(convNum) : jornadaValida(horasNum, vacNum, festNum));

  const resultado = useMemo(() => {
    const tarifa = calcularTarifaHora(brutoNum, horasNum, vacNum, festNum, conConvenio ? convNum : undefined);
    const neto = calcularSueldoNeto(brutoNum, ccaa, situacionFamiliarDefecto, pagas);

    return {
      ...tarifa,
      // netoAnual ya es anual (bruto − SS − IRPF): se divide tal cual entre las horas del año.
      tarifaNeta: neto.netoAnual / tarifa.horasAnuales,
      netoAnual: neto.netoAnual,
      netoMensual: neto.netoMensual,
    };
  }, [brutoNum, horasNum, vacNum, festNum, conConvenio, convNum, ccaa, pagas]);

  const exito = valido && brutoNum > 0;
  useEffect(() => {
    if (!tocado || !exito) return;
    enviar('tarifa_hora_valida');
    if (huboError.current) enviar('tarifa_hora_corregida');
  }, [tocado, exito]);
  // Un error cuenta cuando el visitante deja el campo con un valor no admitido, no mientras lo está escribiendo.
  const alSalir = () => { if (tocado && !valido) { huboError.current = true; enviar('tarifa_hora_error'); } };

  const loc = l ? 'en-GB' : 'es-ES';
  const h = (x: number) => x.toLocaleString(loc, { maximumFractionDigits: 1, useGrouping: 'always' } as Intl.NumberFormatOptions);
  const region = getCCAAByCodigo(ccaa).nombreCorto;
  const fila = 'border-b border-gray-100 dark:border-gray-700';
  const celda = 'px-4 py-2 text-gray-600 dark:text-gray-300';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
      <div className="space-y-6" onBlur={alSalir}>
      <CampoSalario id="ht-bruto" label={l ? 'Gross salary' : 'Salario bruto'} value={brutoAnual} onChange={tocar(setBrutoAnual)} min={0} max={300000} step="any" divisor={pagas} lang={lang} />

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-2">
        <CampoEntrada lang={lang} id="ht-horas" label={l ? 'Hours/week' : 'Horas/semana'} value={horas} onChange={tocar(setHoras)} min={1} max={60} step={1} suffix={l ? 'h/week' : 'h/semana'} />
        <CampoEntrada lang={lang} id="ht-vacaciones" label={l ? 'Weeks of vacation' : 'Semanas vacaciones'} value={vacaciones} onChange={tocar(setVacaciones)} min={0} max={10} step={1} suffix={l ? 'weeks' : 'semanas'} />
        <CampoEntrada lang={lang} id="ht-festivos" label={l ? 'Public holidays/year' : 'Días festivos/año'} value={festivos} onChange={tocar(setFestivos)} min={0} max={20} step={1} suffix={l ? 'days' : 'días'} />
        <CampoEntrada lang={lang} id="ht-convenio" label={l ? 'Annual hours in your agreement (optional)' : 'Jornada anual de convenio (opcional)'} value={convenio} onChange={tocar(setConvenio)} min={100} max={2500} step={1} suffix={l ? 'h/year' : 'h/año'}
          helpText={l ? 'If filled in, it replaces the weekly estimate: vacation and holidays are already deducted.' : 'Si la indicas, sustituye a la estimación semanal: ya descuenta vacaciones y festivos.'} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectorCCAA id="ht-ccaa" value={ccaa} onChange={tocar(setCCAA)} lang={lang} />
        <div role="group" aria-labelledby="ht-pagas-label" className="col-span-full">
          <p id="ht-pagas-label" className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">{l ? 'Number of payments' : 'Número de pagas'}</p>
          <div className="flex gap-2">
            {([14, 12] as const).map((p) => (
              <button key={p} type="button" aria-pressed={pagas === p} onClick={() => tocar(setPagas)(p)} className={`flex-1 rounded-lg border px-4 py-2 text-sm font-medium ${pagas === p ? 'border-brand bg-brand/10 text-brand' : 'border-gray-300 text-gray-600 dark:border-gray-600 dark:text-gray-300'}`}>{p} {l ? 'payments' : 'pagas'}</button>
            ))}
          </div>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{l ? 'With the same annual gross, only the monthly amount changes: the annual total and the hourly rate stay the same.' : 'Con el mismo bruto anual, solo cambia el importe mensual: el total anual y el precio por hora no varían.'}</p>
        </div>
      </div>

      </div>
      <div data-resultat className="space-y-6">
        <BarraResultado />
      {!valido ? (
        <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-200">
          {!brutoOk
            ? (l ? 'Enter an annual gross salary of up to €300,000.' : 'Introduce un salario bruto anual de hasta 300.000 €.')
            : conConvenio
            ? (l
              ? 'Enter an annual working time between 100 and 2,500 hours, or leave the field empty to use the weekly estimate.'
              : 'Introduce una jornada anual de entre 100 y 2.500 horas, o deja el campo vacío para usar la estimación semanal.')
            : (l
              ? 'Enter between 1 and 60 hours per week, 0 to 10 weeks of vacation and 0 to 20 public holidays to see your hourly rate.'
              : 'Introduce entre 1 y 60 horas por semana, de 0 a 10 semanas de vacaciones y de 0 a 20 días festivos para ver tu precio por hora.')}
        </p>
      ) : (<>
      <div role="status" aria-atomic="true" className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 p-6 text-center dark:from-blue-900/30 dark:to-blue-900/10">
          <p data-cle-label className="text-sm font-medium text-blue-600 dark:text-blue-400">{l ? 'Gross hourly rate' : 'Hora bruta'}</p>
          <p data-cle className="mt-1 text-4xl font-bold text-blue-700 dark:text-blue-300">{formatEurosCent(resultado.tarifaBruta)}</p>
          <p className="mt-1 text-xs text-blue-600 dark:text-blue-400">/{l ? 'hour worked' : 'hora trabajada'}</p>
        </div>
        <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 text-center dark:from-emerald-900/30 dark:to-emerald-900/10">
          <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{l ? 'Net hourly rate (approx.)' : 'Hora neta (aprox.)'}</p>
          <p className="mt-1 text-4xl font-bold text-emerald-700 dark:text-emerald-300">{formatEurosCent(resultado.tarifaNeta)}</p>
          <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">/{l ? `hour worked (${region}, single, no children)` : `hora trabajada (${region}, soltero sin hijos)`}</p>
        </div>
      </div>

      <div data-formula className="rounded-lg border border-gray-200 p-4 text-sm text-gray-700 dark:border-gray-600 dark:text-gray-300">
        <p className="font-medium text-charcoal dark:text-gray-100">{l ? 'The formula with your figures' : 'La fórmula con tus datos'}</p>
        <ul className="mt-2 space-y-1 tabular-nums">
          <li>
            {conConvenio
              ? (l ? `Hours per year: ${h(resultado.horasAnuales)} h, as set by your agreement (vacation and holidays already deducted)`
                   : `Horas al año: ${h(resultado.horasAnuales)} h, las de tu convenio (vacaciones y festivos ya descontados)`)
              : (l ? `Hours per year: (52 paid weeks − ${h(vacNum)} of vacation) × ${h(horasNum)} h − ${h(festNum)} public holidays × ${h(horasNum / 5)} h = ${h(resultado.horasAnuales)} h`
                   : `Horas al año: (52 semanas pagadas − ${h(vacNum)} de vacaciones) × ${h(horasNum)} h − ${h(festNum)} festivos × ${h(horasNum / 5)} h = ${h(resultado.horasAnuales)} h`)}
          </li>
          <li>{l ? 'Gross hour' : 'Hora bruta'}: {formatEuros(brutoNum)} ÷ {h(resultado.horasAnuales)} h = {formatEurosCent(resultado.tarifaBruta)}</li>
          <li>{l ? 'Net hour' : 'Hora neta'}: {formatEuros(resultado.netoAnual)} {l ? 'net per year' : 'netos al año'} ÷ {h(resultado.horasAnuales)} h = {formatEurosCent(resultado.tarifaNeta)}</li>
        </ul>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          {l ? 'Public holidays are counted as working days of a five-day week. ' : 'Los festivos se cuentan como días laborables de una semana de cinco días. '}
          <a href={l ? '/en/irpf-calculator/' : '/calculadora-irpf/'} className="text-brand underline">{l ? 'See the full income tax (IRPF) breakdown by region' : 'Ver el desglose completo del IRPF por comunidad'}</a>
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-600">
        <table className="w-full text-sm">
          <tbody>
            <tr className={fila}>
              <td className={celda}>{l ? 'Annual gross salary' : 'Salario bruto anual'}</td>
              <td className="px-4 py-2 text-right tabular-nums font-medium">{formatEuros(brutoNum)}</td>
            </tr>
            <tr className={fila}>
              <td className={celda}>{l ? 'Hours worked per year' : 'Horas trabajadas al año'}</td>
              <td className="px-4 py-2 text-right tabular-nums font-medium">{h(Math.round(resultado.horasAnuales))} h</td>
            </tr>
            <tr className={fila}>
              <td className={celda}>{l ? 'Gross hourly rate' : 'Tarifa hora bruta'}</td>
              <td className="px-4 py-2 text-right tabular-nums font-medium text-blue-600">{formatEurosCent(resultado.tarifaBruta)}</td>
            </tr>
            <tr className={fila}>
              <td className={celda}>{l ? 'Net hourly rate (approx.)' : 'Tarifa hora neta (aprox.)'}</td>
              <td className="px-4 py-2 text-right tabular-nums font-medium text-emerald-600">{formatEurosCent(resultado.tarifaNeta)}</td>
            </tr>
            <tr className={fila}>
              <td className={celda}>{l ? 'Annual net salary' : 'Sueldo neto anual'}</td>
              <td className="px-4 py-2 text-right tabular-nums font-medium">{formatEuros(resultado.netoAnual)}</td>
            </tr>
            <tr>
              <td className={celda}>{l ? `Monthly net salary (${pagas} payments)` : `Sueldo neto mensual (${pagas} pagas)`}</td>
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
