import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { TriageCard, TriagePriority, TriageStage } from '../types/clinical';
import {
  AnimatedModal,
  CLINICAL_EASE,
  SectionReveal,
} from '../components/MotionPrimitives';
import { ClinicalSpinner } from '../components/FeedbackSystem';

interface AdmisionTriageProps {
  triageCards: TriageCard[];
  searchQuery: string;
  onMoveStage: (id: string, nextStage: TriageStage, location?: string) => void;
  onAddTriage: (card: Omit<TriageCard, 'id'>) => void;
  onOpenPatient: (folio: string) => void;
  onStartConsultation: (folio: string) => void;
}

export const AdmisionTriageScreen: React.FC<AdmisionTriageProps> = ({
  triageCards,
  searchQuery,
  onMoveStage,
  onAddTriage,
  onOpenPatient,
  onStartConsultation,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [folio, setFolio] = useState('CF-1128');
  const [summary, setSummary] = useState('');
  const [priority, setPriority] = useState<TriagePriority>('Amarillo');
  const [priorityFilter, setPriorityFilter] = useState<'Todos' | 'Rojo' | 'Amarillo' | 'Verde'>('Todos');
  const [savingIntake, setSavingIntake] = useState(false);

  const q = searchQuery.trim().toLowerCase();
  const visible = triageCards.filter((c) => {
    const matchPriority =
      priorityFilter === 'Todos' || c.priority === priorityFilter;
    const matchQ =
      !q ||
      c.patientName.toLowerCase().includes(q) ||
      c.folio.toLowerCase().includes(q) ||
      c.summary.toLowerCase().includes(q);
    return matchPriority && matchQ;
  });

  const byStage = (stage: TriageStage) => visible.filter((c) => c.stage === stage);

  const badgeStyle = (card: TriageCard) => {
    if (card.stage === 'Asignado') return 'bg-success-container text-on-success-container';
    if (card.priority === 'Rojo') return 'bg-light-error-container text-light-on-error-container';
    if (card.priority === 'Amarillo') return 'bg-warning-container text-on-warning-container';
    if (card.priority === 'Valoración') return 'bg-info-container text-on-info-container';
    return 'bg-success-container text-on-success-container';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || savingIntake) return;
    setSavingIntake(true);
    window.setTimeout(() => {
      onAddTriage({
        folio: folio.trim() || 'CF-1129',
        time: '09:42',
        patientName: name.trim(),
        summary: summary.trim() || 'Ingreso a Urgencias para valoración inicial de enfermería.',
        stage: 'Llegada',
        priority,
        badgeText:
          priority === 'Rojo'
            ? 'Prioridad Roja'
            : priority === 'Amarillo'
              ? 'Por valorar'
              : 'Estándar',
      });
      setSavingIntake(false);
      setName('');
      setSummary('');
      setFolio(`CF-${1130 + Math.floor(Math.random() * 50)}`);
      setShowAddModal(false);
    }, 440);
  };

  return (
    <>
      <SectionReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-bold text-light-on-surface tracking-[-0.4px]">
            Cola de admisión y triage
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Unidad de Urgencias · Sede Central CDMX · Priorización por etapa
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              {
                key: 'Rojo' as const,
                label: 'Rojo: Inmediato',
                base: 'bg-light-error-container text-light-on-error-container',
                ring: 'ring-light-error',
              },
              {
                key: 'Amarillo' as const,
                label: 'Amarillo: Urgente',
                base: 'bg-warning-container text-on-warning-container',
                ring: 'ring-warning',
              },
              {
                key: 'Verde' as const,
                label: 'Verde: Estándar',
                base: 'bg-success-container text-on-success-container',
                ring: 'ring-success',
              },
            ] as const
          ).map((pill) => {
            const active = priorityFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setPriorityFilter(active ? 'Todos' : pill.key)}
                className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold transition-all ${pill.base} ${
                  active ? `ring-2 ${pill.ring}` : 'opacity-85 hover:opacity-100'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowAddModal(true)}
            className="ml-1 inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>Nuevo ingreso</span>
          </motion.button>
        </div>
      </SectionReveal>

      {/* Tablero de 3 columnas */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
        {(['Llegada', 'En triage', 'Asignado'] as TriageStage[]).map((stage, colIdx) => {
          const cards = byStage(stage);
          return (
            <SectionReveal
              key={stage}
              delay={0.06 + colIdx * 0.06}
              className="bg-light-surface-container-low border border-light-outline-variant rounded-[12px] p-4 flex flex-col gap-3.5"
            >
              <header className="flex items-center justify-between">
                <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  {stage}
                </h2>
                <motion.span
                  key={`${stage}-${cards.length}`}
                  initial={{ scale: 0.85, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="px-2 py-0.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[11px] font-semibold tabular-nums"
                >
                  {cards.length}
                </motion.span>
              </header>

              {cards.length === 0 ? (
                <div className="p-4 rounded-[10px] border border-dashed border-light-outline-variant text-center font-body text-[12px] text-light-on-surface-variant">
                  Sin pacientes en esta etapa
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {cards.map((card, cardIdx) => (
                    <motion.article
                      key={card.id}
                      layout
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96, y: -6 }}
                      transition={{
                        duration: 0.26,
                        delay: cardIdx * 0.04,
                        ease: CLINICAL_EASE,
                      }}
                      whileHover={{ y: -2 }}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-4 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-light-primary tabular-nums">
                          {card.folio} · {card.time}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold whitespace-nowrap ${badgeStyle(
                            card,
                          )}`}
                        >
                          {card.badgeText}
                        </span>
                      </div>

                      <p className="font-title text-[15px] font-semibold text-light-on-surface">
                        {card.patientName}
                      </p>
                      <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                        {card.summary}
                      </p>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                        <button
                          type="button"
                          onClick={() => onOpenPatient(card.folio)}
                          className="font-label text-[11px] font-semibold text-light-primary hover:underline"
                        >
                          Ver expediente
                        </button>

                        {stage === 'Llegada' && (
                          <button
                            type="button"
                            onClick={() => onMoveStage(card.id, 'En triage')}
                            className="font-label text-[11px] font-semibold text-light-on-surface hover:text-light-primary hover:underline"
                          >
                            Pasar a valoración →
                          </button>
                        )}

                        {stage === 'En triage' && (
                          <button
                            type="button"
                            onClick={() => onMoveStage(card.id, 'Asignado', 'Cubículo 3')}
                            className="font-label text-[11px] font-semibold text-light-on-surface hover:text-light-primary hover:underline"
                          >
                            Asignar médico →
                          </button>
                        )}

                        {stage === 'Asignado' && (
                          <button
                            type="button"
                            onClick={() => onStartConsultation(card.folio)}
                            className="font-label text-[11px] font-semibold text-light-on-surface hover:text-light-primary hover:underline"
                          >
                            Abrir consulta
                          </button>
                        )}
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              )}
            </SectionReveal>
          );
        })}
      </section>

      {/* Modal animado nuevo ingreso */}
      <AnimatedModal label="Registrar ingreso a triage" open={showAddModal} onClose={() => setShowAddModal(false)}>
        <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-6 flex flex-col gap-4 shadow-lg">
          <header className="flex items-center justify-between">
            <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
              Registrar ingreso en Urgencias
            </h3>
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="p-1 rounded hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold">Nombre del paciente</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Jorge Luis Pineda"
                className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[14px]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Folio</span>
                <input
                  type="text"
                  value={folio}
                  onChange={(e) => setFolio(e.target.value)}
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Nivel inicial</span>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TriagePriority)}
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[13px]"
                >
                  <option value="Rojo">Rojo · Inmediato</option>
                  <option value="Amarillo">Amarillo · Urgente</option>
                  <option value="Verde">Verde · Estándar</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold">Motivo / signos iniciales</span>
              <textarea
                rows={3}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Síntoma principal, duración y signos vitales iniciales…"
                className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[13px]"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-[8px] border border-light-outline-variant font-label text-[13px] font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingIntake}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container disabled:opacity-75"
              >
                {savingIntake && <ClinicalSpinner size="sm" />}
                <span>{savingIntake ? 'Registrando…' : 'Registrar en Llegada'}</span>
              </button>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </>
  );
};
