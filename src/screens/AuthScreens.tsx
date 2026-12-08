import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@heroui/react';
import { DEMO_SESSIONS, MEDIA_ASSETS } from '../data/clinicalSeed';
import { ActiveSession, ScreenId } from '../types/clinical';
import { SmartImage } from '../components/SmartImage';
import { CodexFightCredit, CoreClinicLogo } from '../components/Brand';
import { FormCheckbox, FormField } from '../components/FormField';
import { ThemeQuickToggle } from '../components/Theme';
import {
  CLINICAL_EASE,
  SectionReveal,
  StaggerContainer,
  staggerItemVariants,
} from '../components/MotionPrimitives';
import { ClinicalSpinner, FullScreenLoaderOverlay, useToast } from '../components/FeedbackSystem';

interface LoginScreenProps {
  onLogin: (session: ActiveSession, targetScreen: ScreenId) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onNavigate }) => {
  const { showToast } = useToast();
  const [selectedRole, setSelectedRole] = useState<'medico' | 'enfermeria' | 'recepcion' | 'admin'>(
    'medico',
  );
  const [email, setEmail] = useState(DEMO_SESSIONS.medico.email);
  const [password, setPassword] = useState('••••••••••••');
  const [remember, setRemember] = useState(true);
  const [showRecovery, setShowRecovery] = useState(false);
  const [sendingRecovery, setSendingRecovery] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginStageText, setLoginStageText] = useState('Validando credenciales institucionales…');

  const handleSelectRole = (role: 'medico' | 'enfermeria' | 'recepcion' | 'admin') => {
    setSelectedRole(role);
    setEmail(DEMO_SESSIONS[role].email);
  };

  const handleRecoveryClick = () => {
    if (sendingRecovery) return;
    setSendingRecovery(true);
    window.setTimeout(() => {
      setSendingRecovery(false);
      setShowRecovery(true);
      showToast({
        variant: 'info',
        title: 'Enlace de recuperación enviado',
        description: `Se enviaron instrucciones de restablecimiento a ${email || 'tu correo institucional'}.`,
      });
    }, 550);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    if (!email.trim() || !password.trim()) {
      showToast({
        variant: 'warning',
        title: 'Campos requeridos',
        description: 'Ingresa tu correo institucional y contraseña para continuar.',
      });
      return;
    }

    const baseSession = DEMO_SESSIONS[selectedRole];
    const session: ActiveSession = {
      ...baseSession,
      email: email.trim(),
    };
    const target: ScreenId =
      selectedRole === 'enfermeria'
        ? 'admision-triage'
        : selectedRole === 'recepcion'
          ? 'dashboard-recepcion'
          : selectedRole === 'admin'
            ? 'usuarios-permisos'
            : 'dashboard-medico';

    setIsLoggingIn(true);
    setLoginStageText('Validando credenciales institucionales…');

    window.setTimeout(() => {
      setLoginStageText(`Cargando espacio de ${session.role} (${session.service})…`);
    }, 480);

    window.setTimeout(() => {
      setIsLoggingIn(false);
      onLogin(session, target);
      showToast({
        variant: 'success',
        title: `Sesión iniciada · ${session.name}`,
        description: `Perfil ${session.role} · ${session.service}.`,
      });
    }, 980);
  };

  return (
    <div className="min-h-dvh grid grid-cols-1 grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-12 bg-light-surface text-light-on-surface">
      {/* Panel izquierdo institucional */}
      <motion.aside
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.36, ease: CLINICAL_EASE }}
        className="lg:col-span-5 bg-brand text-brand-ink px-5 py-5 pt-[calc(1.25rem+env(safe-area-inset-top))] lg:p-10 flex flex-col justify-between gap-8 relative overflow-hidden"
      >
        <StaggerContainer className="flex flex-col gap-6 relative z-10" delay={0.05}>
          <motion.div
            variants={staggerItemVariants}
            className="flex items-center justify-between gap-3"
          >
            <CoreClinicLogo tone="brand" size="lg" subtitle="Gestión hospitalaria" animated />
            <ThemeQuickToggle className="lg:hidden text-brand-ink hover:bg-brand-raised" />
          </motion.div>

          <motion.div variants={staggerItemVariants} className="hidden lg:flex flex-col gap-4 pt-4">
            <h1 className="font-display text-[28px] lg:text-[36px] leading-[1.18] tracking-[-0.6px] font-bold text-brand-ink">
              La operación hospitalaria, en una sola vista.
            </h1>
            <p className="font-body text-[15px] leading-[23px] text-brand-muted max-w-prose">
              Acceso seguro a agenda clínica, expediente electrónico, triage de enfermería y
              coordinación de equipos en sede.
            </p>
          </motion.div>

          {/* Imagen arquitectónica del hospital */}
          <motion.div
            variants={staggerItemVariants}
            className="hidden lg:block rounded-[12px] overflow-hidden border border-brand-raised h-64 xl:h-80"
          >
            <SmartImage
              src={MEDIA_ASSETS.hospitalLobby}
              fallbackSrc={MEDIA_ASSETS.hospitalLobbyFallback}
              alt="Vestíbulo moderno del Hospital General San Ángel"
              className="w-full h-full object-cover"
            />
          </motion.div>
        </StaggerContainer>

        <SectionReveal
          delay={0.2}
          className="relative z-10 hidden lg:flex flex-col gap-2 border-t border-brand-raised pt-4"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-brand-muted">
              verified_user
            </span>
            <span className="font-label text-[12px] font-semibold text-brand-ink">
              Hospital General San Ángel · Sede Central CDMX
            </span>
          </div>
          <p className="font-body text-[12px] leading-[18px] text-brand-muted">
            Sistema web diseñado exclusivamente para personal médico, enfermería, recepción y
            administración autorizado.
          </p>
        </SectionReveal>
      </motion.aside>

      {/* Panel derecho de autenticación */}
      <main className="relative lg:col-span-7 flex flex-col items-center justify-start sm:justify-center gap-6 px-4 py-6 sm:p-6 lg:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-light-surface">
        <ThemeQuickToggle className="hidden lg:inline-flex absolute top-6 right-6" />
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.08, ease: CLINICAL_EASE }}
          className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-5 sm:p-8 flex flex-col gap-6"
        >
          <header className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-medium text-light-primary uppercase tracking-wider">
              01 · Acceso institucional
            </span>
            <h2 className="font-headline text-[24px] leading-[32px] sm:text-[28px] sm:leading-[36px] font-bold text-light-on-surface tracking-[-0.4px]">
              Bienvenido de nuevo
            </h2>
            <p className="font-body text-[14px] text-light-on-surface-variant">
              Ingresa con tu cuenta institucional para abrir tu espacio de trabajo.
            </p>
          </header>

          {/* Selector rápido de perfil */}
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-[12px] p-4 flex flex-col gap-2">
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
              Perfil de acceso rápido (demostración)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { key: 'medico', label: 'Médico', icon: 'stethoscope' },
                  { key: 'enfermeria', label: 'Enfermería', icon: 'medical_services' },
                  { key: 'recepcion', label: 'Recepción', icon: 'support_agent' },
                  { key: 'admin', label: 'Administración', icon: 'admin_panel_settings' },
                ] as const
              ).map((item) => {
                const active = selectedRole === item.key;
                return (
                  <motion.button
                    key={item.key}
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    aria-pressed={active}
                    onClick={() => handleSelectRole(item.key)}
                    className={`relative min-h-10 px-2.5 py-1.5 rounded-[8px] border font-label text-[12px] font-semibold text-left flex items-center gap-1.5 transition-colors duration-200 whitespace-nowrap bg-light-surface-container-lowest border-light-outline-variant ${
                      active
                        ? 'z-10 text-light-on-primary'
                        : 'text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="login-role-active"
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        style={{ borderRadius: 8 }}
                        className="absolute -inset-px bg-light-primary"
                      />
                    )}
                    <motion.span
                      aria-hidden="true"
                      initial={false}
                      animate={
                        active
                          ? { scale: [1, 1.3, 1], rotate: [0, -10, 0] }
                          : { scale: 1, rotate: 0 }
                      }
                      transition={{ duration: 0.4, ease: CLINICAL_EASE }}
                      className="relative z-10 material-symbols-outlined text-[16px]"
                    >
                      {item.icon}
                    </motion.span>
                    <span className="relative z-10">{item.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField
              swapKey={selectedRole}
              label="Correo institucional"
              type="email"
              icon="mail"
              value={email}
              onChange={setEmail}
              autoComplete="username"
              isRequired
            />
            <FormField
              swapKey={selectedRole}
              swapDelay={0.14}
              label="Contraseña"
              type="password"
              icon="lock"
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              isRequired
              action={
                <button
                  type="button"
                  disabled={sendingRecovery}
                  onClick={handleRecoveryClick}
                  className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-light-primary hover:underline disabled:opacity-60"
                >
                  {sendingRecovery && <ClinicalSpinner size="sm" className="w-3 h-3" />}
                  <span>{sendingRecovery ? 'Enviando enlace…' : '¿Olvidaste tu contraseña?'}</span>
                </button>
              }
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <FormCheckbox isSelected={remember} onChange={setRemember}>
                Recordar sesión en este equipo
              </FormCheckbox>
              <span className="font-mono text-[11px] font-medium text-success flex items-center gap-1 whitespace-nowrap">
                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                Sede en línea
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isPending={isLoggingIn}
              className="h-12 md:h-11 rounded-[10px] gap-2"
            >
              {isLoggingIn ? (
                <>
                  <ClinicalSpinner size="sm" />
                  <span className="font-label text-[14px] font-semibold">Iniciando sesión…</span>
                </>
              ) : (
                <>
                  <span className="font-label text-[14px] font-semibold">Entrar al sistema</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </>
              )}
            </Button>
          </form>

          <AnimatePresence>
            {showRecovery && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: CLINICAL_EASE }}
                className="rounded-[12px] bg-info-container text-on-info-container p-4 flex items-start gap-2.5"
              >
                <span className="material-symbols-outlined text-[18px] shrink-0">info</span>
                <p className="font-body text-[12px] leading-[18px]">
                  Se enviará un enlace de recuperación a tu correo institucional autorizado.
                  Contacta a Administración si cambiaste de sede.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <footer className="border-t border-light-outline-variant pt-4 flex flex-wrap items-center justify-between gap-2 font-body text-[12px] text-light-on-surface-variant">
            <button
              type="button"
              onClick={() => onNavigate('registro-institucional')}
              className="font-label text-[12px] font-semibold text-light-on-surface hover:text-light-primary hover:underline"
            >
              ¿Nueva institución? <span className="text-light-primary">Registrar hospital</span>
            </button>
          </footer>
        </motion.div>
        <CodexFightCredit className="text-light-on-surface-variant" logoClassName="w-28" />
      </main>

      <FullScreenLoaderOverlay
        open={isLoggingIn}
        title="Iniciando sesión"
        subtitle={loginStageText}
      />
    </div>
  );
};

interface RegisterScreenProps {
  onRegisterComplete: (data: {
    hospitalName: string;
    site: string;
    clues: string;
    adminName: string;
    adminEmail: string;
  }) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  onRegisterComplete,
  onNavigate,
}) => {
  const { showToast } = useToast();
  const [hospitalName, setHospitalName] = useState('Hospital General San Ángel');
  const [site, setSite] = useState('Sede Central · CDMX');
  const [clues, setClues] = useState('DFSSA018294');
  const [adminName, setAdminName] = useState('Ing. Carlos Alberto Vega Morales');
  const [adminEmail, setAdminEmail] = useState('admin@hospitalsanangel.mx');
  const [password, setPassword] = useState('••••••••••••');
  const [authorized, setAuthorized] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerStageText, setRegisterStageText] = useState(
    'Validando clave CLUES y datos de la sede…',
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering) return;
    if (!hospitalName.trim() || !adminName.trim() || !adminEmail.trim()) {
      showToast({
        variant: 'warning',
        title: 'Datos incompletos',
        description: 'Completa el nombre del hospital, responsable y correo institucional.',
      });
      return;
    }

    setIsRegistering(true);
    setRegisterStageText(`Validando registro sanitario ${clues || 'CLUES'} y sede…`);

    window.setTimeout(() => {
      setRegisterStageText('Configurando cuenta administradora y roles clínicos…');
    }, 550);

    window.setTimeout(() => {
      setIsRegistering(false);
      onRegisterComplete({
        hospitalName: hospitalName.trim(),
        site: site.trim(),
        clues: clues.trim(),
        adminName: adminName.trim(),
        adminEmail: adminEmail.trim(),
      });
      showToast({
        variant: 'success',
        title: 'Institución registrada correctamente',
        description: `${hospitalName.trim()} (${site.trim()}) ya está lista para asignar roles.`,
      });
    }, 1150);
  };

  return (
    <div className="min-h-dvh grid grid-cols-1 grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-12 bg-light-surface text-light-on-surface">
      {/* Panel izquierdo institucional */}
      <motion.aside
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.36, ease: CLINICAL_EASE }}
        className="lg:col-span-5 bg-brand text-brand-ink px-5 py-5 pt-[calc(1.25rem+env(safe-area-inset-top))] lg:p-10 flex flex-col justify-between gap-8"
      >
        <StaggerContainer className="flex flex-col gap-6" delay={0.05}>
          <motion.div
            variants={staggerItemVariants}
            className="flex items-center justify-between gap-3"
          >
            <CoreClinicLogo tone="brand" size="lg" subtitle="Alta de sede" animated />
            <ThemeQuickToggle className="lg:hidden text-brand-ink hover:bg-brand-raised" />
          </motion.div>

          <motion.div variants={staggerItemVariants} className="hidden lg:flex flex-col gap-4 pt-4">
            <h1 className="font-display text-[28px] lg:text-[36px] leading-[1.18] tracking-[-0.6px] font-bold text-brand-ink">
              Activa tu hospital en minutos.
            </h1>
            <p className="font-body text-[15px] leading-[23px] text-brand-muted max-w-prose">
              Crea la cuenta administradora inicial de tu institución para configurar sedes,
              especialidades, consultorios y asignar roles a tu equipo.
            </p>
          </motion.div>

          <motion.div
            variants={staggerItemVariants}
            className="hidden lg:flex bg-brand-raised rounded-[12px] p-6 flex-col gap-3"
          >
            <p className="font-label text-[13px] font-semibold text-brand-ink">
              ¿Qué incluye el alta inicial?
            </p>
            <ul className="flex flex-col gap-2 font-body text-[13px] text-brand-muted">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>Administrador general con control de permisos</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>Catálogo base de especialidades y turnos</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>Acceso inmediato para Médico, Enfermería y Recepción</span>
              </li>
            </ul>
          </motion.div>
        </StaggerContainer>

        <SectionReveal
          delay={0.2}
          className="hidden lg:flex border-t border-brand-raised pt-4 items-center justify-between font-body text-[12px] text-brand-muted"
        >
          <span>¿Ya tienes cuenta institucional?</span>
          <button
            type="button"
            onClick={() => onNavigate('inicio-sesion')}
            className="font-label text-[12px] font-semibold text-brand-ink hover:underline"
          >
            Iniciar sesión →
          </button>
        </SectionReveal>
      </motion.aside>

      {/* Panel derecho de registro */}
      <main className="relative lg:col-span-7 flex flex-col items-center justify-start sm:justify-center gap-6 px-4 py-6 sm:p-6 lg:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-light-surface">
        <ThemeQuickToggle className="hidden lg:inline-flex absolute top-6 right-6" />
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.08, ease: CLINICAL_EASE }}
          className="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-5 sm:p-8 flex flex-col gap-6"
        >
          <header className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-medium text-light-primary uppercase tracking-wider">
              01 · Registro institucional
            </span>
            <h2 className="font-headline text-[24px] leading-[32px] sm:text-[28px] sm:leading-[36px] font-bold text-light-on-surface tracking-[-0.4px]">
              Registrar hospital
            </h2>
            <p className="font-body text-[14px] text-light-on-surface-variant">
              Captura los datos de la institución y del responsable inicial.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField
              label="Nombre del hospital o clínica"
              value={hospitalName}
              onChange={setHospitalName}
              autoComplete="organization"
              isRequired
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Sede / Ciudad" value={site} onChange={setSite} isRequired />
              <FormField
                label="CLUES / Registro sanitario"
                value={clues}
                onChange={setClues}
                mono
              />
            </div>
            <FormField
              label="Nombre del responsable inicial"
              value={adminName}
              onChange={setAdminName}
              autoComplete="name"
              isRequired
            />
            <FormField
              label="Correo institucional del responsable"
              type="email"
              value={adminEmail}
              onChange={setAdminEmail}
              autoComplete="email"
              isRequired
            />
            <FormField
              label="Contraseña de acceso"
              type="password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              isRequired
            />
            <FormCheckbox isSelected={authorized} onChange={setAuthorized} isRequired>
              Confirmo que cuento con autorización institucional para administrar cuentas clínicas y
              operativas.
            </FormCheckbox>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isPending={isRegistering}
              className="h-12 md:h-11 rounded-[10px] gap-2"
            >
              {isRegistering ? (
                <>
                  <ClinicalSpinner size="sm" />
                  <span className="font-label text-[14px] font-semibold">
                    Registrando institución…
                  </span>
                </>
              ) : (
                <>
                  <span className="font-label text-[14px] font-semibold">
                    Crear institución y gestionar roles
                  </span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </>
              )}
            </Button>
          </form>

          <button
            type="button"
            onClick={() => onNavigate('inicio-sesion')}
            className="lg:hidden font-label text-[13px] font-semibold text-light-primary"
          >
            ¿Ya tienes cuenta? Iniciar sesión
          </button>
        </motion.div>
        <CodexFightCredit className="text-light-on-surface-variant" logoClassName="w-28" />
      </main>

      <FullScreenLoaderOverlay
        open={isRegistering}
        title="Registrando sede hospitalaria"
        subtitle={registerStageText}
      />
    </div>
  );
};
