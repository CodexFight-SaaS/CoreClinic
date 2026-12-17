import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PatientRecord,
  PrescriptionRecord,
  StudyRecord,
} from '../types/clinical';
import {
  CLINICAL_EASE,
  SectionReveal,
  StaggerContainer,
  rowItemVariants,
} from '../components/MotionPrimitives';
import { ClinicalSpinner } from '../components/FeedbackSystem';

interface OrdenesPrescripcionesProps {
  patients: PatientRecord[];
  selectedFolio: string;
  prescriptions: PrescriptionRecord[];
  studies: StudyRecord[];
  searchQuery: string;
  onAddPrescription: (rx: Omit<PrescriptionRecord, 'id'>) => void;
  onTogglePrescriptionStatus: (id: string, status: PrescriptionRecord['status']) => void;
  onAddStudy: (study: Omit<StudyRecord, 'id'>) => void;
  onUpdateStudyStatus: (id: string, status: StudyRecord['status']) => void;
  onOpenPatient: (folio: string) => void;
}

export const OrdenesPrescripcionesScreen: React.FC<OrdenesPrescripcionesProps> = ({
  patients,
  selectedFolio,
  prescriptions,
  studies,
  searchQuery,
  onAddPrescription,
  onTogglePrescriptionStatus,
  onAddStudy,
  onUpdateStudyStatus,
  onOpenPatient,
}) => {
  const [activeTab, setActiveTab] = useState<'recetas' | 'ordenes'>('recetas');
  const [targetFolio, setTargetFolio] = useState(selectedFolio);

  const [medication, setMedication] = useState('');
  const [dosage, setDosage] = useState('1 tableta');
  const [schedule, setSchedule] = useState('Cada 24 horas');
  const [duration, setDuration] = useState('30 días');
  const [route, setRoute] = useState('Vía oral');

  const [testName, setTestName] = useState('');
  const [category, setCategory] = useState<StudyRecord['category']>('Laboratorio');
  const [priority, setPriority] = useState<StudyRecord['priority']>('Rutina');
  const [orderSummary, setOrderSummary] = useState('');
  const [submittingForm, setSubmittingForm] = useState(false);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);

  const targetPatient = patients.find((p) => p.folio === targetFolio) ?? patients[0];
  const allergyConflict =
    targetPatient.allergy &&
    medication.trim().length > 2 &&
    (medication.toLowerCase().includes('penicil') ||
      medication.toLowerCase().includes('amoxicil') ||
      medication.toLowerCase().includes('ibuprof')) &&
    targetPatient.allergy.toLowerCase().includes(medication.toLowerCase().slice(0, 4));

  const q = searchQuery.trim().toLowerCase();

  const filteredRx = prescriptions.filter(
    (r) =>
      !q ||
      r.patientName.toLowerCase().includes(q) ||
      r.patientFolio.toLowerCase().includes(q) ||
      r.medication.toLowerCase().includes(q),
  );

  const filteredStudies = studies.filter(
    (s) =>
      !q ||
      s.patientName.toLowerCase().includes(q) ||
      s.patientFolio.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q),
  );

  const handleRxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medication.trim() || submittingForm) return;
    setSubmittingForm(true);
    window.setTimeout(() => {
      onAddPrescription({
        patientFolio: targetPatient.folio,
        patientName: targetPatient.shortName,
        medication: medication.trim(),
        dosage: dosage.trim(),
        schedule: schedule.trim(),
        duration: duration.trim(),
        route,
        date: '20 nov 2026 · 09:48',
        prescribedBy: 'Dr. Alejandro Morales',
        status: 'Emitida',
      });
      setSubmittingForm(false);
      setMedication('');
    }, 480);
  };

  const handleStudySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName.trim() || submittingForm) return;
    setSubmittingForm(true);
    window.setTimeout(() => {
      onAddStudy({
        patientFolio: targetPatient.folio,
        patientName: targetPatient.shortName,
        name: testName.trim(),
        category,
        priority,
        date: '20 nov 2026 · 09:50',
        orderedBy: 'Dr. Alejandro Morales',
        status: 'Solicitado',
        summary: orderSummary.trim() || 'Solicitud clínica registrada desde consulta externa.',
      });
      setSubmittingForm(false);
      setTestName('');
      setOrderSummary('');
    }, 480);
  };

  const handleStatusWithLoader = (id: string, fn: () => void) => {
    setBusyItemId(id);
    window.setTimeout(() => {
      fn();
      setBusyItemId(null);
    }, 360);
  };

  return (
    <>
      <SectionReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-[28px] leading-[36px] font-bold text-light-on-surface tracking-[-0.4px]">
            Órdenes y prescripciones
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Emisión de recetas electrónicas con validación de alergias y solicitudes de laboratorio e imagenología.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-light-surface-container-low border border-light-outline-variant rounded-[8px]">
          <button
            type="button"
            onClick={() => setActiveTab('recetas')}
            className={`px-3.5 py-1.5 rounded-[6px] font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'recetas'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Recetas ({prescriptions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ordenes')}
            className={`px-3.5 py-1.5 rounded-[6px] font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'ordenes'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Órdenes diagnósticas ({studies.length})
          </button>
        </div>
      </SectionReveal>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lista principal */}
        <SectionReveal
          delay={0.08}
          className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] overflow-hidden"
        >
          <header className="px-6 py-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
              {activeTab === 'recetas'
                ? 'Recetas electrónicas activas'
                : 'Órdenes de laboratorio e imagenología'}
            </h2>
            <span className="font-mono text-[11px] text-light-on-surface-variant">
              Sede Central CDMX
            </span>
          </header>

          <AnimatePresence mode="wait">
            {activeTab === 'recetas' ? (
              <motion.div
                key="tab-recetas"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: CLINICAL_EASE }}
              >
                <StaggerContainer delay={0.03} className="divide-y divide-light-outline-variant">
                  {filteredRx.map((rx) => (
                    <motion.div
                      key={rx.id}
                      layout
                      variants={rowItemVariants}
                      className="p-4 hover:bg-light-surface-container-low/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[12px] font-semibold text-light-primary">
                            {rx.patientFolio}
                          </span>
                          <p className="font-title text-[15px] font-semibold text-light-on-surface">
                            {rx.medication}
                          </p>
                          <span
                            className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold ${
                              rx.status === 'Dispensada'
                                ? 'bg-success-container text-on-success-container'
                                : rx.status === 'Suspendida'
                                  ? 'bg-light-error-container text-light-on-error-container'
                                  : 'bg-info-container text-on-info-container'
                            }`}
                          >
                            {rx.status}
                          </span>
                        </div>
                        <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                          {rx.patientName} · {rx.dosage}, {rx.schedule} ({rx.route}) · {rx.duration}
                        </p>
                        <p className="font-mono text-[11px] text-light-on-surface-variant mt-0.5">
                          {rx.date} · {rx.prescribedBy}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {rx.status === 'Emitida' && (
                          <motion.button
                            type="button"
                            disabled={busyItemId === rx.id}
                            whileTap={{ scale: 0.97 }}
                            onClick={() =>
                              handleStatusWithLoader(rx.id, () =>
                                onTogglePrescriptionStatus(rx.id, 'Dispensada'),
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container whitespace-nowrap disabled:opacity-70"
                          >
                            {busyItemId === rx.id && <ClinicalSpinner size="sm" className="w-3 h-3" />}
                            <span>Marcar dispensada</span>
                          </motion.button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenPatient(rx.patientFolio)}
                          className="px-2.5 py-1.5 rounded-[8px] border border-light-outline-variant font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container whitespace-nowrap"
                        >
                          Expediente
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </StaggerContainer>
              </motion.div>
            ) : (
              <motion.div
                key="tab-ordenes"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: CLINICAL_EASE }}
              >
                <StaggerContainer delay={0.03} className="divide-y divide-light-outline-variant">
                  {filteredStudies.map((study) => (
                    <motion.div
                      key={study.id}
                      layout
                      variants={rowItemVariants}
                      className="p-4 hover:bg-light-surface-container-low/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[12px] font-semibold text-light-primary">
                            {study.patientFolio}
                          </span>
                          <p className="font-title text-[15px] font-semibold text-light-on-surface">
                            {study.name}
                          </p>
                          <span
                            className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold ${
                              study.status === 'Disponible' || study.status === 'Revisado'
                                ? 'bg-success-container text-on-success-container'
                                : study.priority === 'Urgente'
                                  ? 'bg-warning-container text-on-warning-container'
                                  : 'bg-info-container text-on-info-container'
                            }`}
                          >
                            {study.status}
                          </span>
                        </div>
                        <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                          {study.patientName} · {study.category} · {study.summary}
                        </p>
                        <p className="font-mono text-[11px] text-light-on-surface-variant mt-0.5">
                          {study.date} · {study.orderedBy}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {study.status === 'Disponible' && (
                          <motion.button
                            type="button"
                            disabled={busyItemId === study.id}
                            whileTap={{ scale: 0.97 }}
                            onClick={() =>
                              handleStatusWithLoader(study.id, () =>
                                onUpdateStudyStatus(study.id, 'Revisado'),
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container whitespace-nowrap disabled:opacity-70"
                          >
                            {busyItemId === study.id && <ClinicalSpinner size="sm" className="w-3 h-3" />}
                            <span>Marcar revisado</span>
                          </motion.button>
                        )}
                        {study.status === 'Solicitado' && (
                          <motion.button
                            type="button"
                            disabled={busyItemId === study.id}
                            whileTap={{ scale: 0.97 }}
                            onClick={() =>
                              handleStatusWithLoader(study.id, () =>
                                onUpdateStudyStatus(study.id, 'En proceso'),
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-light-secondary-container text-light-primary font-label text-[12px] font-semibold whitespace-nowrap disabled:opacity-70"
                          >
                            {busyItemId === study.id && <ClinicalSpinner size="sm" className="w-3 h-3" />}
                            <span>Iniciar proceso</span>
                          </motion.button>
                        )}
                        {study.status === 'En proceso' && (
                          <motion.button
                            type="button"
                            disabled={busyItemId === study.id}
                            whileTap={{ scale: 0.97 }}
                            onClick={() =>
                              handleStatusWithLoader(study.id, () =>
                                onUpdateStudyStatus(study.id, 'Disponible'),
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-success text-on-success font-label text-[12px] font-semibold whitespace-nowrap disabled:opacity-70"
                          >
                            {busyItemId === study.id && <ClinicalSpinner size="sm" className="w-3 h-3" />}
                            <span>Publicar resultado</span>
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </StaggerContainer>
              </motion.div>
            )}
          </AnimatePresence>
        </SectionReveal>

        {/* Panel derecho de emisión */}
        <SectionReveal
          delay={0.14}
          className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4"
        >
          <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
              {activeTab === 'recetas' ? 'Nueva receta electrónica' : 'Nueva orden diagnóstica'}
            </h2>
            <span className="font-mono text-[11px] text-light-primary">Firma digital</span>
          </header>

          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Paciente destino
            </span>
            <select
              value={targetFolio}
              onChange={(e) => setTargetFolio(e.target.value)}
              className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[13px] text-light-on-surface"
            >
              {patients.map((p) => (
                <option key={p.folio} value={p.folio}>
                  {p.folio} · {p.fullName}
                </option>
              ))}
            </select>
          </label>

          {targetPatient.allergy && (
            <motion.div
              key={`allergy-${targetPatient.folio}`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-[8px] bg-light-error-container text-light-on-error-container flex items-start gap-2"
            >
              <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">warning</span>
              <p className="font-body text-[12px]">
                <strong>Alerta de seguridad:</strong> Paciente con alergia documentada a{' '}
                {targetPatient.allergy}.
              </p>
            </motion.div>
          )}

          {activeTab === 'recetas' ? (
            <form onSubmit={handleRxSubmit} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Medicamento y presentación</span>
                <input
                  type="text"
                  required
                  value={medication}
                  onChange={(e) => setMedication(e.target.value)}
                  placeholder="Ej. Telmisartán 40 mg tableta"
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[14px]"
                />
              </label>

              {allergyConflict && (
                <p className="font-label text-[12px] text-light-error">
                  Posible interacción con alergia registrada. Verifica el principio activo antes de firmar.
                </p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">Dosis</span>
                  <input
                    type="text"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[13px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">Frecuencia</span>
                  <input
                    type="text"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[13px]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">Duración</span>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[13px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">Vía</span>
                  <select
                    value={route}
                    onChange={(e) => setRoute(e.target.value)}
                    className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[13px]"
                  >
                    <option value="Vía oral">Vía oral</option>
                    <option value="Intravenosa">Intravenosa</option>
                    <option value="Tópica">Tópica</option>
                    <option value="Inhalada">Inhalada</option>
                  </select>
                </label>
              </div>

              <motion.button
                type="submit"
                disabled={submittingForm}
                whileHover={submittingForm ? undefined : { y: -1 }}
                whileTap={submittingForm ? undefined : { scale: 0.99 }}
                className="mt-1 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors disabled:opacity-75"
              >
                {submittingForm && <ClinicalSpinner size="sm" />}
                <span>{submittingForm ? 'Firmando receta…' : 'Firmar y emitir receta'}</span>
              </motion.button>
            </form>
          ) : (
            <form onSubmit={handleStudySubmit} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Estudio solicitado</span>
                <input
                  type="text"
                  required
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  placeholder="Ej. Química sanguínea 24 elementos"
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[14px]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">Área</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as StudyRecord['category'])}
                    className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[13px]"
                  >
                    <option value="Laboratorio">Laboratorio</option>
                    <option value="Imagenología">Imagenología</option>
                    <option value="Cardiología">Cardiología</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold">Prioridad</span>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as StudyRecord['priority'])}
                    className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[13px]"
                  >
                    <option value="Rutina">Rutina</option>
                    <option value="Urgente">Urgente</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold">Indicación clínica</span>
                <textarea
                  rows={3}
                  value={orderSummary}
                  onChange={(e) => setOrderSummary(e.target.value)}
                  placeholder="Motivo diagnóstico o sospecha clínica…"
                  className="rounded-[8px] border border-light-outline-variant px-3 py-2 text-[13px]"
                />
              </label>

              <motion.button
                type="submit"
                disabled={submittingForm}
                whileHover={submittingForm ? undefined : { y: -1 }}
                whileTap={submittingForm ? undefined : { scale: 0.99 }}
                className="mt-1 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors disabled:opacity-75"
              >
                {submittingForm && <ClinicalSpinner size="sm" />}
                <span>{submittingForm ? 'Enviando orden…' : 'Enviar orden a gabinete'}</span>
              </motion.button>
            </form>
          )}
        </SectionReveal>
      </section>
    </>
  );
};
