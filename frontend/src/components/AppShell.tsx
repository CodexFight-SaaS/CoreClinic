import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { Button, Drawer } from '@heroui/react';
import { ActiveSession, PatientRecord, ScreenId } from '../types/clinical';
import { SmartImage } from './SmartImage';
import { CLINICAL_EASE, useScrollChrome } from './MotionPrimitives';
import { CodexFightCredit, CoreClinicLogo, CoreClinicMark } from './Brand';
import { ThemeModeSelector, ThemeQuickToggle } from './Theme';
import { ClinicalSpinner, TopRouteProgressBar } from './FeedbackSystem';
import { UserProfileModal } from './UserProfileModal';

interface AppShellProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onLogout: () => void;
  isLoggingOut?: boolean;
  isRouteLoading?: boolean;
  session: ActiveSession;
  onUpdateSession: (patch: Partial<ActiveSession>) => void;
  onSwitchSession: (nextSession: ActiveSession) => void;
  patients: PatientRecord[];
  onOpenPatient: (folio: string) => void;
  onStartConsultation: (folio: string) => void;
  triagePendingCount: number;
  pageTitle: string;
  roleChip: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

interface NavItem {
  id: ScreenId;
  label: string;
  icon: string;
  badge?: number;
}

/** Compara sin mayúsculas ni acentos: "maria" encuentra a "María". */
const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Accesos de la barra inferior en móvil; el resto vive en "Más". */
const BOTTOM_NAV: ScreenId[] = [
  'dashboard-medico',
  'agenda-clinica',
  'expediente-paciente',
  'admision-triage',
];

export const AppShell: React.FC<AppShellProps> = ({
  currentScreen,
  onNavigate,
  onLogout,
  isLoggingOut = false,
  isRouteLoading = false,
  session,
  onUpdateSession,
  onSwitchSession,
  patients,
  onOpenPatient,
  onStartConsultation,
  triagePendingCount,
  pageTitle,
  roleChip,
  searchQuery,
  onSearchChange,
  headerRight,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const { hidden, scrolled, canGoTop } = useScrollChrome();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 36, restDelta: 0.001 });
  const chromeHidden = hidden && !searchFocused && !mobileSearchOpen;

  const navItems: NavItem[] = [
    { id: 'dashboard-medico', label: 'Mi día', icon: 'today' },
    { id: 'dashboard-recepcion', label: 'Recepción', icon: 'support_agent' },
    { id: 'agenda-clinica', label: 'Agenda', icon: 'calendar_month' },
    { id: 'expediente-paciente', label: 'Expediente', icon: 'folder_shared' },
    { id: 'consulta-clinica', label: 'Consulta', icon: 'stethoscope' },
    { id: 'ordenes-prescripciones', label: 'Órdenes y recetas', icon: 'prescriptions' },
    { id: 'admision-triage', label: 'Triage', icon: 'emergency', badge: triagePendingCount },
    { id: 'hospitalizacion-camas', label: 'Camas', icon: 'bed' },
    { id: 'reportes-operativos', label: 'Reportes', icon: 'bar_chart' },
    { id: 'usuarios-permisos', label: 'Usuarios y roles', icon: 'admin_panel_settings' },
  ];

  const quickPatientMatches = useMemo(() => {
    const q = normalize(searchQuery.trim());
    if (!q) return [];
    return patients
      .filter(
        (p) =>
          normalize(p.fullName).includes(q) ||
          normalize(p.shortName).includes(q) ||
          normalize(p.folio).includes(q) ||
          normalize(p.curp).includes(q),
      )
      .slice(0, 4);
  }, [patients, searchQuery]);

  const handleNavClick = (id: ScreenId) => {
    onNavigate(id);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
  };

  const handleLogoutClick = () => {
    setMobileMenuOpen(false);
    onLogout();
  };

  const renderSidebarContent = (instancePrefix: string) => (
    <div className="flex flex-col justify-between gap-6 min-h-full">
      <div className="flex flex-col gap-5">
        <motion.button
          type="button"
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.16, ease: CLINICAL_EASE }}
          onClick={() => handleNavClick('mapa-modulos')}
          className="flex items-center gap-2 px-2 py-1 rounded text-left hover:bg-light-surface-container-low transition-colors"
          title="Abrir mapa completo de módulos (12 pantallas)"
        >
          <CoreClinicLogo subtitle="Sede Central · CDMX" />
        </motion.button>

        <nav className="flex flex-col gap-0.5" aria-label="Navegación clínica">
          {navItems.map((item, idx) => {
            const active = currentScreen === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.24, delay: idx * 0.025, ease: CLINICAL_EASE }}
                whileHover={{ x: active ? 0 : 2 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => handleNavClick(item.id)}
                className={`relative w-full flex items-center justify-between px-2.5 py-2.5 lg:py-2 rounded text-[14px] font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`nav-active-bg-${instancePrefix}`}
                    transition={{ duration: 0.24, ease: CLINICAL_EASE }}
                    className="absolute inset-0 rounded bg-light-secondary-container"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                  <span
                    className={`material-symbols-outlined text-[20px] shrink-0 ${
                      active ? 'material-fill' : ''
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <motion.span
                    key={item.badge}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2, ease: CLINICAL_EASE }}
                    className="relative z-10 px-1.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-mono text-[11px] font-semibold tabular-nums"
                  >
                    {item.badge}
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2.5">
        <motion.button
          type="button"
          whileHover={{ x: 1 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.14, ease: CLINICAL_EASE }}
          onClick={() => {
            setMobileMenuOpen(false);
            setProfileModalOpen(true);
          }}
          title="Ver o editar perfil institucional"
          className="group w-full flex items-center justify-between gap-2 p-1.5 rounded-[10px] text-left hover:bg-light-surface-container-low transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0">
              {session.avatarUrl ? (
                <SmartImage
                  src={session.avatarUrl}
                  fallbackSrc={session.fallbackAvatarUrl}
                  alt={session.name}
                  initials={session.initials}
                  className="w-10 h-10 rounded-full object-cover border border-light-outline-variant"
                />
              ) : (
                <span className="w-10 h-10 rounded-full bg-light-secondary-container text-light-primary flex items-center justify-center font-label text-[13px] font-semibold">
                  {session.initials}
                </span>
              )}
              <span
                aria-hidden="true"
                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-light-surface-container-lowest ${
                  session.availability === 'En pausa'
                    ? 'bg-warning'
                    : session.availability === 'En procedimiento'
                      ? 'bg-info'
                      : 'bg-success'
                }`}
              />
            </div>
            <div className="min-w-0">
              <p className="font-label text-[13px] font-semibold text-light-on-surface truncate group-hover:text-light-primary transition-colors">
                {session.name}
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                {session.service}
              </p>
            </div>
          </div>
          <span className="material-symbols-outlined text-[18px] text-light-outline group-hover:text-light-primary transition-colors shrink-0">
            chevron_right
          </span>
        </motion.button>

        <div className="flex items-center justify-between gap-1">
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={handleLogoutClick}
            className="flex items-center gap-1.5 px-2 py-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-error font-label text-[12px] font-semibold transition-colors whitespace-nowrap disabled:opacity-60"
          >
            {isLoggingOut ? (
              <ClinicalSpinner size="sm" className="w-3.5 h-3.5" />
            ) : (
              <span className="material-symbols-outlined text-[16px]">logout</span>
            )}
            <span>{isLoggingOut ? 'Saliendo…' : 'Cerrar sesión'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('mapa-modulos')}
            className="px-2 py-1.5 rounded text-light-primary hover:bg-light-secondary-container/60 font-label text-[12px] font-semibold transition-colors whitespace-nowrap"
          >
            12 vistas
          </button>
        </div>

        <ThemeModeSelector />
        <CodexFightCredit className="justify-center pt-1 text-light-on-surface-variant" />
      </div>
    </div>
  );

  const renderSearch = (autoFocus: boolean) => (
    <>
      <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none">
        search
      </span>
      <input
        autoFocus={autoFocus}
        aria-label="Buscar paciente, folio o cita"
        type="search"
        value={searchQuery}
        onFocus={() => setSearchFocused(true)}
        onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Buscar paciente, folio CF- o cita…"
        className="w-full rounded-[8px] border border-light-outline-variant bg-light-surface-container-low pl-10 pr-3 py-2 md:py-1.5 font-body text-[13px] text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors"
      />

      {/* Resultados rápidos de pacientes desde cualquier módulo */}
      <AnimatePresence>
        {searchFocused && searchQuery.trim().length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16, ease: CLINICAL_EASE }}
            className="absolute left-0 right-0 top-full mt-1.5 bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] shadow-lg overflow-hidden z-40"
          >
            <div className="px-3 py-2 bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                Coincidencias en expedientes
              </span>
              <span className="font-mono text-[10px] text-light-primary">
                {quickPatientMatches.length} encontrados
              </span>
            </div>
            {quickPatientMatches.length === 0 ? (
              <p className="px-3 py-3 font-body text-[12px] text-light-on-surface-variant">
                Filtrando registros en la vista actual…
              </p>
            ) : (
              <div className="divide-y divide-light-outline-variant">
                {quickPatientMatches.map((p) => (
                  <div
                    key={p.folio}
                    className="px-3 py-2.5 flex items-center justify-between gap-2 hover:bg-light-surface-container-low transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-label text-[12px] font-semibold text-light-on-surface truncate">
                        {p.shortName}
                      </p>
                      <p className="font-mono text-[11px] text-light-on-surface-variant">
                        {p.folio} · {p.age} años
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onOpenPatient(p.folio);
                          setSearchFocused(false);
                          setMobileSearchOpen(false);
                        }}
                        className="px-2 py-1 rounded-[6px] border border-light-outline-variant font-label text-[11px] font-semibold text-light-on-surface hover:bg-light-surface-container"
                      >
                        Expediente
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onStartConsultation(p.folio);
                          setSearchFocused(false);
                          setMobileSearchOpen(false);
                        }}
                        className="px-2 py-1 rounded-[6px] bg-light-primary text-light-on-primary font-label text-[11px] font-semibold hover:bg-light-primary-container"
                      >
                        Atender
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  const bottomItems = BOTTOM_NAV.flatMap((id) => navItems.filter((item) => item.id === id));

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      <TopRouteProgressBar active={isRouteLoading} />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[248px] shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant min-h-screen sticky top-0 h-screen flex-col p-4 overflow-y-auto">
        {renderSidebarContent('desktop')}
      </aside>

      {/* Menú lateral en móvil y tableta */}
      <Drawer.Backdrop
        isOpen={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        className="lg:hidden"
      >
        <Drawer.Content placement="left" className="lg:hidden">
          <Drawer.Dialog
            aria-label="Menú principal"
            className="w-[288px] max-w-[85vw] h-full rounded-none rounded-r-[16px] p-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] overflow-y-auto"
          >
            {renderSidebarContent('mobile')}
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <motion.header
          animate={{ y: chromeHidden ? '-100%' : '0%' }}
          transition={{ duration: 0.28, ease: CLINICAL_EASE }}
          className={`sticky top-0 z-20 pt-[env(safe-area-inset-top)] bg-light-surface-container-lowest/90 backdrop-blur-md border-b border-light-outline-variant transition-shadow ${
            scrolled ? 'shadow-[0_6px_20px_-12px_rgba(0,0,0,0.35)]' : ''
          }`}
        >
          <div className="h-16 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menú"
                className="lg:hidden size-10 shrink-0 inline-flex items-center justify-center rounded-[10px] hover:bg-light-surface-container-low"
              >
                <CoreClinicMark className="w-7 h-7" />
              </button>
              <motion.span
                key={pageTitle}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: CLINICAL_EASE }}
                className="font-title text-[16px] font-semibold text-light-on-surface truncate"
              >
                {pageTitle}
              </motion.span>
              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-light-surface-container-low font-label text-[11px] font-semibold text-light-on-surface-variant whitespace-nowrap shrink-0">
                {roleChip}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <Button
                isIconOnly
                variant="ghost"
                aria-label={mobileSearchOpen ? 'Cerrar búsqueda' : 'Buscar'}
                aria-expanded={mobileSearchOpen}
                onPress={() => {
                  if (mobileSearchOpen) onSearchChange('');
                  setMobileSearchOpen((v) => !v);
                }}
                className="md:hidden size-10 rounded-[10px]"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {mobileSearchOpen ? 'close' : 'search'}
                </span>
              </Button>
              <div className="relative hidden md:flex items-center w-56 lg:w-72 xl:w-80">
                {renderSearch(false)}
              </div>

              <ThemeQuickToggle />

              {headerRight ?? (
                <Button
                  variant="primary"
                  aria-label="Iniciar consulta"
                  onPress={() => onNavigate('consulta-clinica')}
                  className="h-10 w-10 sm:w-auto px-0 sm:px-4 rounded-[10px] gap-1.5 shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    add
                  </span>
                  <span className="hidden sm:inline font-label text-[13px] font-semibold">
                    Iniciar consulta
                  </span>
                </Button>
              )}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {mobileSearchOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: CLINICAL_EASE }}
                className="md:hidden px-3 pb-3"
              >
                <div className="relative flex items-center">{renderSearch(true)}</div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Avance de lectura de la página */}
          <motion.div
            aria-hidden="true"
            style={{ scaleX: progress }}
            className={`absolute inset-x-0 -bottom-px h-[2px] origin-left bg-light-primary transition-opacity ${
              scrolled ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </motion.header>

        <main className="p-4 lg:p-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:pb-10 max-w-[1180px] 2xl:max-w-[1440px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentScreen}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: CLINICAL_EASE }}
              className="flex flex-col gap-6"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Barra inferior en móvil: se oculta al bajar y vuelve al subir */}
      <motion.nav
        aria-label="Accesos principales"
        animate={{ y: chromeHidden ? '110%' : '0%' }}
        transition={{ duration: 0.28, ease: CLINICAL_EASE }}
        className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 max-w-lg mx-auto">
          {bottomItems.map((item) => {
            const active = currentScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`relative h-16 flex flex-col items-center justify-center gap-1 font-label text-[11px] font-semibold ${
                  active ? 'text-light-primary' : 'text-light-on-surface-variant'
                }`}
              >
                <span className="relative px-3.5 py-0.5">
                  {active && (
                    <motion.span
                      layoutId="bottom-nav-active"
                      transition={{ duration: 0.24, ease: CLINICAL_EASE }}
                      className="absolute inset-0 rounded-full bg-light-secondary-container"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`relative material-symbols-outlined text-[22px] ${active ? 'material-fill' : ''}`}
                  >
                    {item.icon}
                  </span>
                  {!!item.badge && (
                    <span className="absolute -top-1 right-0 min-w-4 px-1 rounded-full bg-light-error text-light-on-error font-mono text-[10px] leading-4 text-center">
                      {item.badge}
                    </span>
                  )}
                </span>
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            aria-label="Más módulos"
            onClick={() => setMobileMenuOpen(true)}
            className="h-16 flex flex-col items-center justify-center gap-1 font-label text-[11px] font-semibold text-light-on-surface-variant"
          >
            <span className="px-3.5 py-0.5">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                menu
              </span>
            </span>
            Más
          </button>
        </div>
      </motion.nav>

      {/* Volver arriba: aparece al subir en páginas largas */}
      <AnimatePresence>
        {canGoTop && !hidden && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            transition={{ duration: 0.2, ease: CLINICAL_EASE }}
            className="fixed right-4 lg:right-6 bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-6 z-20"
          >
            <Button
              isIconOnly
              variant="primary"
              aria-label="Volver arriba"
              onPress={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="size-11 rounded-full shadow-lg"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_upward
              </span>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <UserProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        session={session}
        onUpdateSession={onUpdateSession}
        onSwitchSession={onSwitchSession}
        onLogout={onLogout}
      />
    </div>
  );
};
