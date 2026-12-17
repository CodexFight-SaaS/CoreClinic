import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DAILY_REPORT_DATA, SERVICE_REPORT_ROWS } from '../data/clinicalSeed';
import {
  CLINICAL_EASE,
  SectionReveal,
  StaggerContainer,
  rowItemVariants,
  staggerItemVariants,
} from '../components/MotionPrimitives';
import { ClinicalSpinner, useToast } from '../components/FeedbackSystem';

export const ReportesOperativosScreen: React.FC = () => {
  const { showToast } = useToast();
  const [period, setPeriod] = useState<'semana' | 'mes'>('semana');
  const [exportedNote, setExportedNote] = useState(false);
  const [loadingPeriod, setLoadingPeriod] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);

  const chartData = DAILY_REPORT_DATA[period];

  const totalConsultas = chartData.reduce((acc, row) => acc + row.consultas, 0);
  const totalUrgencias = chartData.reduce((acc, row) => acc + row.urgencias, 0);
  const avgOccupancy = Math.round(
    chartData.reduce((acc, row) => acc + row.ocupacion, 0) / chartData.length,
  );

  const handleChangePeriod = (next: 'semana' | 'mes') => {
    if (next === period || loadingPeriod) return;
    setLoadingPeriod(true);
    window.setTimeout(() => {
      setPeriod(next);
      setLoadingPeriod(false);
      showToast({
        variant: 'info',
        title: `Indicadores actualizados (${next === 'semana' ? 'Semana actual' : 'Último mes'})`,
        description: 'Gráficas de consultas, urgencias y ocupación sincronizadas.',
      });
    }, 360);
  };

  const handleExportCsv = () => {
    if (exportingCsv) return;
    setExportingCsv(true);
    window.setTimeout(() => {
      const headers = ['Servicio', 'Consultas', 'Tiempo triage promedio', 'Estancia media', 'Ocupacion'];
      const rows = SERVICE_REPORT_ROWS.map((r) => [
        r.service,
        String(r.consultas),
        r.triagePromedio,
        r.estanciaMedia,
        r.ocupacion,
      ]);
      const csv = [headers, ...rows].map((line) => line.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `coreclinic-reporte-${period}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      setExportingCsv(false);
      setExportedNote(true);
      showToast({
        variant: 'success',
        title: 'Reporte CSV descargado',
        description: `Archivo coreclinic-reporte-${period}.csv generado correctamente.`,
      });
      setTimeout(() => setExportedNote(false), 3000);
    }, 450);
  };

  return (
    <>
      <SectionReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-bold text-light-on-surface tracking-[-0.4px]">
            Reportes operativos
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Hospital General San Ángel · Sede Central CDMX · Indicadores clínicos y ocupación hospitalaria
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-light-surface-container-low border border-light-outline-variant rounded-[8px]">
            <button
              type="button"
              disabled={loadingPeriod}
              onClick={() => handleChangePeriod('semana')}
              className={`px-3 py-1 rounded-[6px] font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                period === 'semana'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Semana actual
            </button>
            <button
              type="button"
              disabled={loadingPeriod}
              onClick={() => handleChangePeriod('mes')}
              className={`px-3 py-1 rounded-[6px] font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                period === 'mes'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Último mes
            </button>
          </div>

          <motion.button
            type="button"
            disabled={exportingCsv}
            whileHover={exportingCsv ? undefined : { y: -1 }}
            whileTap={exportingCsv ? undefined : { scale: 0.98 }}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-[12px] font-semibold text-light-on-surface whitespace-nowrap disabled:opacity-70"
          >
            {exportingCsv ? (
              <ClinicalSpinner size="sm" className="w-3.5 h-3.5 text-light-primary" />
            ) : (
              <span className="material-symbols-outlined text-[16px]">download</span>
            )}
            <span>{exportingCsv ? 'Exportando…' : 'Exportar CSV'}</span>
          </motion.button>
        </div>
      </SectionReveal>

      <AnimatePresence>
        {exportedNote && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: CLINICAL_EASE }}
            className="rounded-[10px] bg-success-container text-on-success-container px-4 py-2.5 flex items-center gap-2 font-label text-[13px] font-semibold"
          >
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span>Archivo CSV operativo descargado correctamente.</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* KPIs ejecutivos */}
      <StaggerContainer
        as="section"
        delay={0.05}
        className="metric-grid grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        {[
          {
            label: 'Ocupación hospitalaria',
            value: `${avgOccupancy}%`,
            sub: 'Meta ≤ 85%',
            subColor: 'text-success',
          },
          {
            label: 'Consultas completadas',
            value: totalConsultas,
            sub: '+8% vs periodo previo',
            subColor: 'text-light-on-surface-variant',
          },
          {
            label: 'Atenciones de urgencias',
            value: totalUrgencias,
            sub: '9 min espera media',
            subColor: 'text-warning',
          },
          {
            label: 'Estancia promedio',
            value: '2.6 d',
            sub: 'Medicina + Cirugía',
            subColor: 'text-info',
          },
        ].map((kpi) => (
          <motion.article
            key={kpi.label}
            variants={staggerItemVariants}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.16, ease: CLINICAL_EASE }}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-5 flex flex-col gap-1.5"
          >
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              {kpi.label}
            </span>
            <div className="flex items-baseline justify-between">
              <p className="font-display text-[32px] font-bold text-light-on-surface tabular-nums">
                {kpi.value}
              </p>
              <span className={`font-body text-[12px] ${kpi.subColor}`}>{kpi.sub}</span>
            </div>
          </motion.article>
        ))}
      </StaggerContainer>

      {/* Gráficas operativas */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SectionReveal
          delay={0.14}
          className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4"
        >
          <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div>
              <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                Volumen de consultas y urgencias
              </h2>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                Comparativa por jornada en Sede Central CDMX
              </p>
            </div>
            <div className="flex items-center gap-3 font-label text-[11px] font-semibold text-light-on-surface-variant">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-(--chart-1) inline-block" />
                Consultas
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-(--chart-2) inline-block" />
                Urgencias
              </span>
            </div>
          </header>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-light-outline-variant)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: 'var(--color-light-on-surface-variant)' }}
                  axisLine={{ stroke: 'var(--color-light-outline-variant)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: 'var(--color-light-on-surface-variant)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--color-light-surface-container)', stroke: 'var(--color-light-outline)', fillOpacity: 0.5 }}
                  itemStyle={{ color: 'var(--color-light-on-surface)' }}
                  contentStyle={{
                    backgroundColor: 'var(--color-light-surface-container-lowest)',
                    borderColor: 'var(--color-light-outline-variant)',
                    color: 'var(--color-light-on-surface)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="consultas" name="Consultas" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="urgencias" name="Urgencias" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionReveal>

        <SectionReveal
          delay={0.18}
          className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4"
        >
          <header>
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
              Tendencia de ocupación (%)
            </h2>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              Porcentaje de camas ocupadas por corte
            </p>
          </header>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-light-outline-variant)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: 'var(--color-light-on-surface-variant)' }}
                  axisLine={{ stroke: 'var(--color-light-outline-variant)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: 'var(--color-light-on-surface-variant)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--color-light-surface-container)', stroke: 'var(--color-light-outline)', fillOpacity: 0.5 }}
                  itemStyle={{ color: 'var(--color-light-on-surface)' }}
                  contentStyle={{
                    backgroundColor: 'var(--color-light-surface-container-lowest)',
                    borderColor: 'var(--color-light-outline-variant)',
                    color: 'var(--color-light-on-surface)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="ocupacion"
                  name="Ocupación %"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  fill="var(--chart-2)"
                  fillOpacity={0.25}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionReveal>
      </section>

      {/* Tabla de desempeño por servicio */}
      <SectionReveal
        delay={0.22}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] overflow-hidden"
      >
        <header className="px-6 py-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
            Desempeño por servicio clínico
          </h2>
          <span className="font-mono text-[11px] text-light-on-surface-variant">Corte 20 nov 2026</span>
        </header>
        <div className="overflow-x-auto">
          <table className="stack-table w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Servicio
                </th>
                <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                  Consultas
                </th>
                <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                  Triage promedio
                </th>
                <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                  Estancia media
                </th>
                <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                  Ocupación
                </th>
              </tr>
            </thead>
            <StaggerContainer
              as="tbody"
              delay={0.24}
              className="divide-y divide-light-outline-variant"
            >
              {SERVICE_REPORT_ROWS.map((row) => (
                <motion.tr
                  key={row.service}
                  variants={rowItemVariants}
                  onClick={() =>
                    showToast({
                      variant: 'info',
                      title: `${row.service} · Ocupación ${row.ocupacion}`,
                      description: `${row.consultas} consultas · Triage ${row.triagePromedio} · Estancia media ${row.estanciaMedia}.`,
                    })
                  }
                  className="hover:bg-light-surface-container-low/60 transition-colors cursor-pointer"
                >
                  <td className="px-6 py-3.5 font-label text-[14px] font-semibold text-light-on-surface">
                    {row.service}
                  </td>
                  <td data-label="Consultas" className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface text-right tabular-nums">
                    {row.consultas}
                  </td>
                  <td data-label="Triage promedio" className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface-variant text-right tabular-nums">
                    {row.triagePromedio}
                  </td>
                  <td data-label="Estancia media" className="px-6 py-3.5 font-mono text-[13px] text-light-on-surface-variant text-right tabular-nums">
                    {row.estanciaMedia}
                  </td>
                  <td data-label="Ocupación" className="px-6 py-3.5 font-mono text-[13px] font-semibold text-light-primary text-right tabular-nums">
                    {row.ocupacion}
                  </td>
                </motion.tr>
              ))}
            </StaggerContainer>
          </table>
        </div>
      </SectionReveal>
    </>
  );
};
