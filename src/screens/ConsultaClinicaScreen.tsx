import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PatientRecord, ScreenId } from '../types/clinical';
import { SmartImage } from '../components/SmartImage';
import {
  CLINICAL_EASE,
  SectionReveal,
  StaggerContainer,
  rowItemVariants,
} from '../components/MotionPrimitives';
import { ClinicalSpinner } from '../components/FeedbackSystem';

interface ConsultaClinicaProps {
  patients: PatientRecord[];
  selectedFolio: string;
  onSelectFolio: (folio: string) => void;
  onSaveConsultation: (
    folio: string,
    payload: {
      reason: string;
      bp: string;
      hr: string;
      cie10: string;
      note: string;
      close: boolean;
    },
  ) => void;
  onOpenPatient: (folio: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const ConsultaClinicaScreen: React.FC<ConsultaClinicaProps> = ({
  patients,
  selectedFolio,
  onSelectFolio,
  onSaveConsultation,
  onOpenPatient,
  onNavigate,
}) => {
  const patient = patients.find((p) => p.folio === selectedFolio) ?? patients[0];

  const [reason, setReason] = useState(
    'Control mensual de presión arterial y revisión de biometría hemática',
  );
  const [bp, setBp] = useState(patient.bp.replace('/', ' / '));
  const [hr, setHr] = useState(patient.hr.replace(' lpm', ''));
  const [cie10, setCie10] = useState('I10 · Hipertensión esencial (primaria) controlada');
  const [note, setNote] = useState(
    'Paciente asintomática, con cifras tensionales dentro de meta. Biometría hemática sin alteraciones. Se mantiene Losartán 50 mg c/24h y cita de seguimiento en 30 días.',
  );
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [savingMode, setSavingMode] = useState<'draft' | 'close' | null>(null);
  const [lastSavedLabel, setLastSavedLabel] = useState('Guardado automático hace 1 min');

  useEffect(() => {
    setBp(patient.bp.replace('/', ' / '));
    setHr(patient.hr.replace(' lpm', ''));
    setSavedBanner(null);
  }, [patient.folio, patient.bp, patient.hr]);

  const handleSave = (close: boolean) => {
    if (savingMode) return;
    setSavingMode(close ? 'close' : 'draft');
    window.setTimeout(() => {
      onSaveConsultation(patient.folio, { reason, bp, hr, cie10, note, close });
      setSavingMode(null);
      setLastSavedLabel(close ? 'Consulta cerrada hace unos segundos' : 'Borrador guardado hace unos segundos');
      setSavedBanner(
        close
          ? `Consulta cerrada y vinculada al expediente ${patient.folio}.`
          : `Borrador guardado en el expediente ${patient.folio}.`,
      );
    }, 520);
  };

  return (
    <>
      {/* Contexto del paciente activo */}
      <motion.div
        key={patient.folio}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: CLINICAL_EASE }}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-4 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          {patient.avatarUrl ? (
            <SmartImage
              src={patient.avatarUrl}
              fallbackSrc={patient.fallbackAvatarUrl}
              alt={patient.fullName}
              initials={patient.initials}
              className="w-11 h-11 rounded-full object-cover border border-light-outline-variant shrink-0"
            />
          ) : (
            <span className="w-11 h-11 rounded-full bg-light-secondary-container text-light-primary flex items-center justify-center font-label text-[14px] font-semibold shrink-0">
              {patient.initials}
            </span>
          )}
          <div className="min-w-0">
            <p className="font-title text-[16px] font-semibold text-light-on-surface truncate">
              {patient.fullName} ·{' '}
              <span className="font-mono text-[13px] text-light-primary">{patient.folio}</span>
            </p>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              {patient.age} años · {patient.sex} · Consultorio 4
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Cambiar paciente en consulta"
            value={patient.folio}
            onChange={(e) => onSelectFolio(e.target.value)}
            className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1 font-label text-[12px] font-semibold text-light-on-surface"
          >
            {patients.map((p) => (
              <option key={p.folio} value={p.folio}>
                {p.folio} · {p.shortName}
              </option>
            ))}
          </select>

          {patient.allergy && (
            <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-[11px] font-semibold whitespace-nowrap">
              Alergia: {patient.allergy}
            </span>
          )}
        </div>
      </motion.div>

      {/* Formulario clínico + Contexto guiado */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <SectionReveal delay={0.08} className="lg:col-span-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSave(true);
            }}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  Motivo de consulta
                </span>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  Presión arterial (mmHg)
                </span>
                <input
                  type="text"
                  value={bp}
                  onChange={(e) => setBp(e.target.value)}
                  className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-mono text-[13px] text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  Frecuencia cardiaca (lpm)
                </span>
                <input
                  type="text"
                  value={hr}
                  onChange={(e) => setHr(e.target.value)}
                  className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-mono text-[13px] text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  Evaluación y diagnóstico (CIE-10)
                </span>
                <input
                  type="text"
                  value={cie10}
                  onChange={(e) => setCie10(e.target.value)}
                  required
                  className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  Nota clínica y plan terapéutico
                </span>
                <textarea
                  rows={4}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  required
                  className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] leading-[21px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors"
                />
              </label>
            </div>

            <AnimatePresence>
              {savedBanner && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: CLINICAL_EASE }}
                  className="rounded-[12px] bg-success-container text-on-success-container p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    <span className="font-label text-[13px] font-semibold">{savedBanner}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenPatient(patient.folio)}
                    className="font-label text-[12px] font-semibold underline whitespace-nowrap"
                  >
                    Ver en expediente
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
              <span className="font-body text-[12px] text-light-on-surface-variant">
                {lastSavedLabel}
              </span>
              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  disabled={Boolean(savingMode)}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSave(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap disabled:opacity-65"
                >
                  {savingMode === 'draft' && <ClinicalSpinner size="sm" />}
                  <span>{savingMode === 'draft' ? 'Guardando…' : 'Guardar borrador'}</span>
                </motion.button>
                <motion.button
                  type="submit"
                  disabled={Boolean(savingMode)}
                  whileHover={savingMode ? undefined : { y: -1 }}
                  whileTap={savingMode ? undefined : { scale: 0.98 }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap disabled:opacity-75"
                >
                  {savingMode === 'close' && <ClinicalSpinner size="sm" />}
                  <span>
                    {savingMode === 'close' ? 'Cerrando consulta…' : 'Guardar y cerrar consulta'}
                  </span>
                </motion.button>
              </div>
            </footer>
          </form>
        </SectionReveal>

        {/* Panel lateral de contexto guiado */}
        <SectionReveal
          delay={0.14}
          className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4"
        >
          <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
            Contexto de la consulta
          </h2>

          <StaggerContainer as="ol" delay={0.16} className="flex flex-col gap-2.5 font-body text-[14px]">
            {[
              { label: '1. Motivo de consulta', done: reason.trim().length > 3 },
              { label: '2. Signos vitales', done: bp.trim().length > 2 && hr.trim().length > 0 },
              { label: '3. Evaluación y diagnóstico', done: cie10.trim().length > 3 },
              { label: '4. Nota clínica y receta', done: note.trim().length > 10 },
            ].map((step) => (
              <motion.li
                key={step.label}
                variants={rowItemVariants}
                className={`flex items-center gap-2 font-medium transition-colors ${
                  step.done ? 'text-light-primary' : 'text-light-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {step.done ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <span>{step.label}</span>
              </motion.li>
            ))}
          </StaggerContainer>

          <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
            <p className="font-label text-[12px] font-semibold text-light-on-surface">
              Acciones vinculadas
            </p>
            <button
              type="button"
              onClick={() => onNavigate('ordenes-prescripciones')}
              className="text-left font-label text-[12px] font-semibold text-light-primary hover:underline"
            >
              + Solicitar estudio de laboratorio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ordenes-prescripciones')}
              className="text-left font-label text-[12px] font-semibold text-light-primary hover:underline"
            >
              + Emitir receta médica
            </button>
            <button
              type="button"
              onClick={() => onOpenPatient(patient.folio)}
              className="text-left font-label text-[12px] font-semibold text-light-on-surface-variant hover:text-light-primary hover:underline"
            >
              Revisar historial completo →
            </button>
          </div>
        </SectionReveal>
      </div>
    </>
  );
};
