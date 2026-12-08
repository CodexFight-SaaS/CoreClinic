import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ActiveSession, StaffAvailability, StaffRole } from '../types/clinical';
import { DEMO_SESSIONS } from '../data/clinicalSeed';
import { SmartImage } from './SmartImage';
import { AnimatedModal, CLINICAL_EASE } from './MotionPrimitives';
import { ClinicalSpinner, useToast } from './FeedbackSystem';

interface UserProfileModalProps {
  open: boolean;
  onClose: () => void;
  session: ActiveSession;
  onUpdateSession: (patch: Partial<ActiveSession>) => void;
  onSwitchSession: (nextSession: ActiveSession) => void;
  onLogout: () => void;
}

const ROLE_PERMISSIONS: Record<
  StaffRole,
  { expediente: boolean; agenda: boolean; ordenes: boolean; reportes: boolean }
> = {
  Médico: { expediente: true, agenda: true, ordenes: true, reportes: false },
  Enfermería: { expediente: true, agenda: true, ordenes: false, reportes: false },
  Recepción: { expediente: false, agenda: true, ordenes: false, reportes: false },
  Dirección: { expediente: true, agenda: true, ordenes: false, reportes: true },
  Administración: { expediente: true, agenda: true, ordenes: true, reportes: true },
};

const AVAILABILITY_STYLES: Record<StaffAvailability, string> = {
  'En turno': 'bg-success-container text-on-success-container',
  'En procedimiento': 'bg-info-container text-on-info-container',
  'En pausa': 'bg-warning-container text-on-warning-container',
};

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  open,
  onClose,
  session,
  onUpdateSession,
  onSwitchSession,
  onLogout,
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'resumen' | 'editar'>('resumen');
  const [saving, setSaving] = useState(false);
  const [switchingKey, setSwitchingKey] = useState<string | null>(null);

  const [name, setName] = useState(session.name);
  const [service, setService] = useState(session.service);
  const [shift, setShift] = useState(session.shift ?? 'Matutino · 08:00–15:00');
  const [extension, setExtension] = useState(session.extension ?? 'Ext. 2404 · Sede Central');
  const [availability, setAvailability] = useState<StaffAvailability>(
    session.availability ?? 'En turno',
  );

  useEffect(() => {
    if (open) {
      setName(session.name);
      setService(session.service);
      setShift(session.shift ?? 'Matutino · 08:00–15:00');
      setExtension(session.extension ?? 'Ext. 2404 · Sede Central');
      setAvailability(session.availability ?? 'En turno');
      setActiveTab('resumen');
    }
  }, [open, session]);

  const perms = ROLE_PERMISSIONS[session.role];
  const currentAvailability: StaffAvailability = session.availability ?? 'En turno';

  const handleQuickAvailability = (next: StaffAvailability) => {
    setAvailability(next);
    onUpdateSession({ availability: next });
    showToast({
      variant: next === 'En turno' ? 'success' : 'info',
      title: `Disponibilidad actualizada: ${next}`,
      description: `${session.name} · ${session.service}`,
    });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    window.setTimeout(() => {
      const cleanName = name.trim();
      const initials = cleanName
        .replace(/^(Dr\.|Dra\.|Enf\.|Lic\.|Ing\.)\s*/i, '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() ?? '')
        .join('');

      onUpdateSession({
        name: cleanName,
        service: service.trim() || session.service,
        shift: shift.trim(),
        extension: extension.trim(),
        availability,
        initials: initials || session.initials,
      });
      setSaving(false);
      setActiveTab('resumen');
      showToast({
        variant: 'success',
        title: 'Perfil actualizado',
        description: 'Los datos de tu perfil institucional se aplicaron en todo el sistema.',
      });
    }, 450);
  };

  const handleSwitchDemoProfile = (key: keyof typeof DEMO_SESSIONS) => {
    if (switchingKey) return;
    const next = DEMO_SESSIONS[key];
    if (next.email === session.email) return;
    setSwitchingKey(key);
    window.setTimeout(() => {
      onSwitchSession(next);
      setSwitchingKey(null);
      onClose();
      showToast({
        variant: 'success',
        title: `Perfil cambiado a ${next.name}`,
        description: `${next.role} · ${next.service}`,
      });
    }, 480);
  };

  return (
    <AnimatedModal label="Perfil institucional" open={open} onClose={() => !saving && !switchingKey && onClose()} maxWidth="max-w-lg">
      <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] shadow-xl overflow-hidden flex flex-col">
        {/* Cabecera clínica del perfil */}
        <div className="bg-brand text-brand-ink p-5 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar perfil"
            className="absolute top-4 right-4 p-1.5 rounded-[8px] text-brand-muted hover:bg-brand-raised hover:text-brand-ink transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>

          <div className="flex items-center gap-4 pr-8">
            {session.avatarUrl ? (
              <SmartImage
                src={session.avatarUrl}
                fallbackSrc={session.fallbackAvatarUrl}
                alt={session.name}
                initials={session.initials}
                className="w-16 h-16 rounded-full object-cover border-2 border-brand-ink/80 shrink-0"
              />
            ) : (
              <span className="w-16 h-16 rounded-full bg-brand-ink text-[#005158] flex items-center justify-center font-headline text-[20px] font-bold shrink-0">
                {session.initials}
              </span>
            )}

            <div className="min-w-0 flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-brand-raised text-brand-muted font-label text-[11px] font-semibold">
                  {session.role}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold ${AVAILABILITY_STYLES[currentAvailability]}`}
                >
                  {currentAvailability}
                </span>
              </div>
              <h2 className="font-headline text-[20px] leading-snug font-bold text-brand-ink truncate">
                {session.name}
              </h2>
              <p className="font-body text-[13px] text-brand-muted truncate">
                {session.service} · Hospital General San Ángel
              </p>
            </div>
          </div>
        </div>

        {/* Pestañas */}
        <div className="px-5 pt-3 border-b border-light-outline-variant flex items-center gap-5 bg-light-surface-container-low/50">
          {(
            [
              { id: 'resumen', label: 'Credencial y permisos' },
              { id: 'editar', label: 'Editar perfil' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-2.5 font-label text-[13px] font-semibold transition-colors ${
                  active
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
                {active && (
                  <motion.span
                    layoutId="profile-modal-tab-underline"
                    transition={{ duration: 0.2, ease: CLINICAL_EASE }}
                    className="absolute left-0 right-0 bottom-0 h-0.5 bg-light-primary"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Contenido */}
        <div className="p-5 max-h-[65vh] overflow-y-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'resumen' ? (
              <motion.div
                key="tab-resumen"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: CLINICAL_EASE }}
                className="flex flex-col gap-5"
              >
                {/* Estado rápido de disponibilidad */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant uppercase tracking-wider">
                    Estado en turno
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['En turno', 'En procedimiento', 'En pausa'] as StaffAvailability[]).map(
                      (status) => {
                        const selected = currentAvailability === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => handleQuickAvailability(status)}
                            className={`px-2.5 py-1.5 rounded-[8px] font-label text-[12px] font-semibold border transition-colors whitespace-nowrap ${
                              selected
                                ? 'bg-light-secondary-container text-light-primary border-light-primary'
                                : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:bg-light-surface-container-low'
                            }`}
                          >
                            {status}
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                {/* Ficha de datos institucionales */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-[10px] bg-light-surface-container-low border border-light-outline-variant/60">
                    <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                      Correo institucional
                    </span>
                    <p className="font-mono text-[12px] text-light-on-surface truncate mt-0.5">
                      {session.email}
                    </p>
                  </div>
                  <div className="p-3 rounded-[10px] bg-light-surface-container-low border border-light-outline-variant/60">
                    <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                      Cédula / Matrícula
                    </span>
                    <p className="font-mono text-[12px] font-semibold text-light-primary mt-0.5">
                      {session.licenseId ?? 'SAN-004921'}
                    </p>
                  </div>
                  <div className="p-3 rounded-[10px] bg-light-surface-container-low border border-light-outline-variant/60">
                    <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                      Turno asignado
                    </span>
                    <p className="font-body text-[13px] text-light-on-surface mt-0.5">
                      {session.shift ?? 'Matutino · 08:00–15:00'}
                    </p>
                  </div>
                  <div className="p-3 rounded-[10px] bg-light-surface-container-low border border-light-outline-variant/60">
                    <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                      Ubicación / Extensión
                    </span>
                    <p className="font-body text-[13px] text-light-on-surface mt-0.5">
                      {session.extension ?? 'Ext. 2404 · Sede Central'}
                    </p>
                  </div>
                </div>

                {/* Permisos del rol activo */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant uppercase tracking-wider">
                    Permisos activos del rol
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: 'Expediente clínico', allowed: perms.expediente },
                      { label: 'Agenda y citas', allowed: perms.agenda },
                      { label: 'Órdenes y recetas', allowed: perms.ordenes },
                      { label: 'Reportes operativos', allowed: perms.reportes },
                    ].map((p) => (
                      <div
                        key={p.label}
                        className={`px-3 py-2 rounded-[8px] border flex items-center gap-2 font-body text-[12px] ${
                          p.allowed
                            ? 'bg-success-container/40 border-success/25 text-on-success-container'
                            : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant opacity-75'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {p.allowed ? 'check_circle' : 'lock'}
                        </span>
                        <span className="font-medium truncate">{p.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cambio rápido de perfil institucional */}
                <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant uppercase tracking-wider">
                    Cambiar perfil activo (demo)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { key: 'medico', label: 'Dr. Morales · Médico', icon: 'stethoscope' },
                        { key: 'enfermeria', label: 'Enf. Mendoza · Triage', icon: 'medical_services' },
                        { key: 'recepcion', label: 'Lic. Ríos · Recepción', icon: 'support_agent' },
                        { key: 'admin', label: 'Ing. Vega · Admin', icon: 'admin_panel_settings' },
                      ] as const
                    ).map((item) => {
                      const isCurrent = DEMO_SESSIONS[item.key].email === session.email;
                      const isBusy = switchingKey === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          disabled={isCurrent || Boolean(switchingKey)}
                          onClick={() => handleSwitchDemoProfile(item.key)}
                          className={`px-3 py-2 rounded-[8px] border text-left flex items-center gap-2 font-label text-[12px] font-semibold transition-colors ${
                            isCurrent
                              ? 'bg-light-secondary-container border-light-primary text-light-primary cursor-default'
                              : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-60'
                          }`}
                        >
                          {isBusy ? (
                            <ClinicalSpinner size="sm" className="w-3.5 h-3.5 text-light-primary" />
                          ) : (
                            <span className="material-symbols-outlined text-[16px] shrink-0">
                              {item.icon}
                            </span>
                          )}
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="tab-editar"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: CLINICAL_EASE }}
                onSubmit={handleSaveEdit}
                className="flex flex-col gap-3.5"
              >
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Nombre visible
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Servicio / Área adscrita
                  </span>
                  <input
                    type="text"
                    required
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[12px] font-semibold text-light-on-surface">
                      Turno
                    </span>
                    <input
                      type="text"
                      value={shift}
                      onChange={(e) => setShift(e.target.value)}
                      className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-[13px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[12px] font-semibold text-light-on-surface">
                      Extensión / Ubicación
                    </span>
                    <input
                      type="text"
                      value={extension}
                      onChange={(e) => setExtension(e.target.value)}
                      className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-[13px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Disponibilidad en turno
                  </span>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value as StaffAvailability)}
                    className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-[13px] text-light-on-surface"
                  >
                    <option value="En turno">En turno</option>
                    <option value="En procedimiento">En procedimiento</option>
                    <option value="En pausa">En pausa</option>
                  </select>
                </label>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setActiveTab('resumen')}
                    className="px-4 py-2 rounded-[8px] border border-light-outline-variant font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container disabled:opacity-75"
                  >
                    {saving && <ClinicalSpinner size="sm" />}
                    <span>{saving ? 'Guardando…' : 'Guardar cambios'}</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Pie del modal */}
        <footer className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low/50 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-light-error hover:bg-light-error-container/60 font-label text-[12px] font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            <span>Cerrar sesión</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container font-label text-[12px] font-semibold text-light-on-surface transition-colors"
          >
            Cerrar
          </button>
        </footer>
      </div>
    </AnimatedModal>
  );
};
