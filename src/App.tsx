import React, { useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AppShell } from './components/AppShell';
import { ThemeProvider } from './components/Theme';
import {
  FullScreenLoaderOverlay,
  ToastProvider,
  useToast,
} from './components/FeedbackSystem';
import {
  DEMO_SESSIONS,
  INITIAL_APPOINTMENTS,
  INITIAL_BEDS,
  INITIAL_PATIENTS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_STAFF,
  INITIAL_STUDIES,
  INITIAL_TRIAGE,
} from './data/clinicalSeed';
import {
  ActiveSession,
  AppointmentSlot,
  HospitalBed,
  PatientRecord,
  PrescriptionRecord,
  ScreenId,
  StaffAccount,
  StudyRecord,
  TriageCard,
  TriageStage,
} from './types/clinical';
import { LoginScreen, RegisterScreen } from './screens/AuthScreens';
import { DashboardMedicoScreen } from './screens/DashboardMedicoScreen';
import { DashboardRecepcionScreen } from './screens/DashboardRecepcionScreen';
import { AgendaClinicaScreen } from './screens/AgendaClinicaScreen';
import { ExpedientePacienteScreen } from './screens/ExpedientePacienteScreen';
import { ConsultaClinicaScreen } from './screens/ConsultaClinicaScreen';
import { OrdenesPrescripcionesScreen } from './screens/OrdenesPrescripcionesScreen';
import { AdmisionTriageScreen } from './screens/AdmisionTriageScreen';
import { HospitalizacionCamasScreen } from './screens/HospitalizacionCamasScreen';
import { ReportesOperativosScreen } from './screens/ReportesOperativosScreen';
import { UsuariosPermisosScreen } from './screens/UsuariosPermisosScreen';
import { MapaModulosScreen } from './screens/MapaModulosScreen';

const SCREEN_META: Record<ScreenId, { title: string; roleChip: string }> = {
  'inicio-sesion': { title: 'Inicio de sesión', roleChip: '01 · Acceso' },
  'registro-institucional': { title: 'Registro institucional', roleChip: '01 · Alta de sede' },
  'dashboard-medico': { title: 'Mi día', roleChip: 'Médico · Fase 01' },
  'dashboard-recepcion': { title: 'Recepción', roleChip: 'Recepción · Admisión' },
  'agenda-clinica': { title: 'Agenda clínica', roleChip: 'Médico · Fase 01' },
  'expediente-paciente': { title: 'Expediente clínico', roleChip: 'Médico · Fase 01' },
  'consulta-clinica': { title: 'Consulta clínica', roleChip: 'En curso · 09:32' },
  'ordenes-prescripciones': { title: 'Órdenes y prescripciones', roleChip: 'Atención clínica' },
  'admision-triage': { title: 'Admisión y triage', roleChip: 'Enfermería · Fase 02' },
  'hospitalizacion-camas': { title: 'Hospitalización y camas', roleChip: 'Operación · Censo' },
  'reportes-operativos': { title: 'Reportes operativos', roleChip: 'Dirección · Operación' },
  'usuarios-permisos': { title: 'Usuarios, roles y permisos', roleChip: 'Administración · Base' },
  'mapa-modulos': { title: 'Mapa de módulos', roleChip: 'CoreClinic · 12 vistas' },
};

function AppContent() {
  const { showToast } = useToast();
  const routeTimerRef = useRef<number | null>(null);

  const [currentScreen, setCurrentScreen] = useState<ScreenId>('inicio-sesion');
  const [session, setSession] = useState<ActiveSession>(DEMO_SESSIONS.medico);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolio, setSelectedFolio] = useState('CF-1042');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isRouteLoading, setIsRouteLoading] = useState(false);

  const [patients, setPatients] = useState<PatientRecord[]>(INITIAL_PATIENTS);
  const [appointments, setAppointments] = useState<AppointmentSlot[]>(INITIAL_APPOINTMENTS);
  const [studies, setStudies] = useState<StudyRecord[]>(INITIAL_STUDIES);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>(INITIAL_PRESCRIPTIONS);
  const [triageCards, setTriageCards] = useState<TriageCard[]>(INITIAL_TRIAGE);
  const [beds, setBeds] = useState<HospitalBed[]>(INITIAL_BEDS);
  const [staff, setStaff] = useState<StaffAccount[]>(INITIAL_STAFF);

  const triagePendingCount = useMemo(
    () => triageCards.filter((c) => c.stage !== 'Asignado').length,
    [triageCards],
  );

  const ensurePatientRecord = (folio: string, fullName: string, reason?: string) => {
    setPatients((prev) => {
      if (prev.some((p) => p.folio === folio)) return prev;
      const parts = fullName.trim().split(/\s+/);
      const initials = parts
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() ?? '')
        .join('');
      const shortName = parts.slice(0, 2).join(' ') || fullName;
      const newRecord: PatientRecord = {
        folio,
        fullName,
        shortName,
        initials: initials || 'PX',
        age: 38,
        sex: fullName.trim().split(' ')[0]?.endsWith('a') ? 'Femenino' : 'Masculino',
        curp: `${initials || 'PX'}900101HDFR01`,
        bloodType: 'O+',
        phone: '+52 55 5482 1900',
        personalHistory: 'Expediente recién aperturado desde admisión clínica.',
        bp: '120/78',
        hr: '74 lpm',
        temp: '36.6 °C',
        spo2: '98%',
        lastVitalsTime: 'hoy 09:40',
        consultations: [],
        activities: [
          {
            id: `act-init-${Date.now()}`,
            title: 'Apertura de expediente clínico',
            description: reason || 'Registro inicial de paciente en Sede Central CDMX.',
            timestamp: '20 nov · 09:40',
            category: 'consulta',
          },
        ],
      };
      return [newRecord, ...prev];
    });
  };

  const navigate = (screen: ScreenId) => {
    if (routeTimerRef.current) {
      window.clearTimeout(routeTimerRef.current);
    }
    setIsRouteLoading(true);
    setCurrentScreen(screen);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    routeTimerRef.current = window.setTimeout(() => {
      setIsRouteLoading(false);
    }, 340);
  };

  const openPatient = (folio: string) => {
    const exists = patients.some((p) => p.folio === folio);
    setSelectedFolio(exists ? folio : 'CF-1042');
    navigate('expediente-paciente');
  };

  const startConsultation = (folio: string) => {
    const exists = patients.some((p) => p.folio === folio);
    setSelectedFolio(exists ? folio : 'CF-1042');
    navigate('consulta-clinica');
  };

  const handleLogin = (newSession: ActiveSession, target: ScreenId) => {
    setSession(newSession);
    navigate(target);
  };

  const handleLogout = () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    window.setTimeout(() => {
      setIsLoggingOut(false);
      setSearchQuery('');
      setCurrentScreen('inicio-sesion');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      showToast({
        variant: 'info',
        title: 'Sesión cerrada de forma segura',
        description: `Se cerró la sesión de ${session.name}.`,
      });
    }, 820);
  };

  const handleRegisterInstitution = (data: {
    hospitalName: string;
    site: string;
    clues: string;
    adminName: string;
    adminEmail: string;
  }) => {
    const initials = data.adminName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('');
    setSession({
      name: data.adminName,
      email: data.adminEmail,
      role: 'Administración',
      service: data.site,
      initials: initials || 'AD',
    });
    setStaff((prev) => {
      if (prev.some((u) => u.email.toLowerCase() === data.adminEmail.toLowerCase())) return prev;
      return [
        {
          id: `usr-${Date.now()}`,
          name: data.adminName,
          email: data.adminEmail,
          role: 'Administración',
          service: data.site,
          status: 'Activo',
          permissions: { expediente: true, agenda: true, ordenes: true, reportes: true },
        },
        ...prev,
      ];
    });
    navigate('usuarios-permisos');
  };

  const handleUpdateAppointmentStatus = (id: string, status: AppointmentSlot['status']) => {
    const target = appointments.find((a) => a.id === id);
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === id
          ? {
              ...apt,
              status,
              checkedIn: status === 'En espera' || status === 'En consulta' || apt.checkedIn,
              shortLabel:
                status === 'Cerrada'
                  ? `Cerrada · ${apt.patientName.split(' ')[0]}`
                  : status === 'En espera'
                    ? `En espera · ${apt.patientName.split(' ')[0]}`
                    : apt.shortLabel,
            }
          : apt,
      ),
    );
    if (target) {
      const variant =
        status === 'Cancelada'
          ? 'warning'
          : status === 'Cerrada' || status === 'En espera'
            ? 'success'
            : 'info';
      showToast({
        variant,
        title: `Cita actualizada a "${status}"`,
        description: `${target.patientName} (${target.folio}) · ${target.time} · ${target.room}.`,
      });
    }
  };

  const handleAddAppointment = (apt: Omit<AppointmentSlot, 'id'>) => {
    ensurePatientRecord(apt.folio, apt.patientName, apt.reason);
    setAppointments((prev) => [{ ...apt, id: `apt-${Date.now()}` }, ...prev]);
    showToast({
      variant: 'success',
      title: 'Cita registrada correctamente',
      description: `${apt.patientName} (${apt.folio}) · ${apt.day} a las ${apt.time}.`,
    });
  };

  const handleSaveConsultation = (
    folio: string,
    payload: {
      reason: string;
      bp: string;
      hr: string;
      cie10: string;
      note: string;
      close: boolean;
    },
  ) => {
    const cleanBp = payload.bp.replace(/\s+/g, '');
    const cleanHr = payload.hr.includes('lpm') ? payload.hr : `${payload.hr} lpm`;

    setPatients((prev) =>
      prev.map((p) => {
        if (p.folio !== folio) return p;
        return {
          ...p,
          bp: cleanBp,
          hr: cleanHr,
          lastVitalsTime: 'hoy 09:42',
          consultations: [
            {
              id: `cons-${Date.now()}`,
              date: '20 nov 2026',
              time: '09:42',
              physician: session.name,
              specialty: session.service,
              reason: payload.reason,
              bp: payload.bp,
              hr: payload.hr,
              temp: p.temp,
              cie10: payload.cie10,
              note: payload.note,
              status: payload.close ? 'Cerrada' : 'Borrador',
            },
            ...p.consultations,
          ],
          activities: [
            {
              id: `act-${Date.now()}`,
              title: payload.close
                ? `Consulta clínica cerrada · ${session.service}`
                : 'Borrador de consulta guardado',
              description: `${session.name} · ${payload.cie10}`,
              timestamp: '20 nov · 09:42',
              category: 'consulta',
            },
            ...p.activities,
          ],
        };
      }),
    );

    if (payload.close) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.folio === folio && a.day === 'VIE 20'
            ? { ...a, status: 'Cerrada', shortLabel: `Cerrada · ${a.patientName.split(' ')[0]}` }
            : a,
        ),
      );
      showToast({
        variant: 'success',
        title: `Consulta cerrada · ${folio}`,
        description: `Diagnóstico ${payload.cie10} vinculado al expediente clínico.`,
      });
    } else {
      showToast({
        variant: 'info',
        title: `Borrador guardado · ${folio}`,
        description: 'Puedes continuar editando la nota antes del cierre definitivo.',
      });
    }
  };

  const handleAddPrescription = (rx: Omit<PrescriptionRecord, 'id'>) => {
    setPrescriptions((prev) => [{ ...rx, id: `rx-${Date.now()}` }, ...prev]);
    setPatients((prev) =>
      prev.map((p) =>
        p.folio === rx.patientFolio
          ? {
              ...p,
              activities: [
                {
                  id: `act-rx-${Date.now()}`,
                  title: 'Receta electrónica emitida',
                  description: `${rx.medication} · ${rx.dosage} ${rx.schedule} (${rx.route}) por ${rx.duration}.`,
                  timestamp: '20 nov · 09:48',
                  category: 'receta',
                },
                ...p.activities,
              ],
            }
          : p,
      ),
    );
    showToast({
      variant: 'success',
      title: 'Receta firmada y emitida',
      description: `${rx.medication} para ${rx.patientName} (${rx.patientFolio}).`,
    });
  };

  const handleTogglePrescriptionStatus = (
    id: string,
    status: PrescriptionRecord['status'],
  ) => {
    const rx = prescriptions.find((r) => r.id === id);
    setPrescriptions((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    if (rx) {
      showToast({
        variant: 'success',
        title: `Receta marcada como ${status}`,
        description: `${rx.medication} · ${rx.patientName}.`,
      });
    }
  };

  const handleAddStudy = (study: Omit<StudyRecord, 'id'>) => {
    setStudies((prev) => [{ ...study, id: `std-${Date.now()}` }, ...prev]);
    setPatients((prev) =>
      prev.map((p) =>
        p.folio === study.patientFolio
          ? {
              ...p,
              activities: [
                {
                  id: `act-std-${Date.now()}`,
                  title: `${study.name} · Solicitado`,
                  description: `${study.category} (${study.priority}) · ${study.summary}`,
                  timestamp: '20 nov · 09:50',
                  category: 'estudio',
                },
                ...p.activities,
              ],
            }
          : p,
      ),
    );
    showToast({
      variant: 'success',
      title: 'Orden diagnóstica enviada',
      description: `${study.name} (${study.priority}) enviada a ${study.category}.`,
    });
  };

  const handleUpdateStudyStatus = (id: string, status: StudyRecord['status']) => {
    const study = studies.find((s) => s.id === id);
    setStudies((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    if (study) {
      showToast({
        variant: status === 'Revisado' || status === 'Disponible' ? 'success' : 'info',
        title: `Estudio actualizado a "${status}"`,
        description: `${study.name} · ${study.patientFolio} (${study.patientName}).`,
      });
    }
  };

  const handleMoveTriageStage = (id: string, nextStage: TriageStage, location?: string) => {
    const card = triageCards.find((c) => c.id === id);
    setTriageCards((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (nextStage === 'En triage') {
          return {
            ...item,
            stage: 'En triage',
            priority: 'Valoración',
            badgeText: 'En valoración',
          };
        }
        return {
          ...item,
          stage: 'Asignado',
          priority: 'Verde',
          badgeText: location ?? 'Cubículo 3',
          assignedLocation: location ?? 'Cubículo 3',
          summary: `Asignado a Urgencias · ${session.name}.`,
        };
      }),
    );
    if (card) {
      showToast({
        variant: nextStage === 'Asignado' ? 'success' : 'info',
        title:
          nextStage === 'Asignado'
            ? `Paciente asignado a ${location ?? 'Cubículo 3'}`
            : 'Paciente pasado a valoración de triage',
        description: `${card.patientName} (${card.folio}).`,
      });
    }
  };

  const handleAddTriage = (card: Omit<TriageCard, 'id'>) => {
    ensurePatientRecord(card.folio, card.patientName, card.summary);
    setTriageCards((prev) => [{ ...card, id: `tri-${Date.now()}` }, ...prev]);
    showToast({
      variant: card.priority === 'Rojo' ? 'error' : card.priority === 'Amarillo' ? 'warning' : 'success',
      title: `Nuevo ingreso en Urgencias (${card.priority})`,
      description: `${card.patientName} (${card.folio}) añadido a Llegada.`,
    });
  };

  const handleUpdateBed = (bedId: string, patch: Partial<HospitalBed>) => {
    const bed = beds.find((b) => b.id === bedId);
    if (patch.folio && patch.patientName) {
      ensurePatientRecord(patch.folio, patch.patientName, patch.diagnosis);
    }
    setBeds((prev) => prev.map((b) => (b.id === bedId ? { ...b, ...patch } : b)));
    if (bed) {
      showToast({
        variant: patch.status === 'Limpieza' ? 'warning' : 'success',
        title: `Cama ${bed.code} · ${patch.status ?? bed.status}`,
        description:
          patch.status === 'Ocupada' && patch.patientName
            ? `Ingreso confirmado para ${patch.patientName} (${patch.folio ?? 'Sin folio'}).`
            : patch.status === 'Limpieza'
              ? 'Alta registrada y desinfección terminal solicitada.'
              : 'Cama sanitizada y disponible para nuevo ingreso.',
      });
    }
  };

  const handleAddStaff = (account: Omit<StaffAccount, 'id'>) => {
    setStaff((prev) => [{ ...account, id: `usr-${Date.now()}` }, ...prev]);
    showToast({
      variant: 'success',
      title: 'Invitación institucional enviada',
      description: `${account.name} (${account.role} · ${account.service}) agregado al directorio.`,
    });
  };

  const handleToggleStaffStatus = (id: string) => {
    const user = staff.find((u) => u.id === id);
    const nextStatus = user?.status === 'Activo' ? 'Inactivo' : 'Activo';
    setStaff((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        return { ...u, status: nextStatus };
      }),
    );
    if (user) {
      showToast({
        variant: nextStatus === 'Activo' ? 'success' : 'warning',
        title: `Cuenta ${nextStatus === 'Activo' ? 'activada' : 'desactivada'}`,
        description: `${user.name} (${user.role}) ahora está ${nextStatus}.`,
      });
    }
  };

  if (currentScreen === 'inicio-sesion') {
    return <LoginScreen onLogin={handleLogin} onNavigate={navigate} />;
  }

  if (currentScreen === 'registro-institucional') {
    return (
      <RegisterScreen
        onRegisterComplete={handleRegisterInstitution}
        onNavigate={navigate}
      />
    );
  }

  const meta = SCREEN_META[currentScreen];

  const customHeaderRight =
    currentScreen === 'consulta-clinica' ? (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => openPatient(selectedFolio)}
          className="hidden sm:block px-3.5 py-2 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
        >
          Ver expediente
        </button>
        <button
          type="button"
          onClick={() => navigate('ordenes-prescripciones')}
          aria-label="Recetar u ordenar"
          className="inline-flex items-center justify-center gap-1.5 size-10 sm:w-auto sm:h-auto sm:px-4 sm:py-2 rounded-[8px] bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-[13px] font-semibold whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]">prescriptions</span>
          <span className="hidden sm:inline">Recetar / Ordenar</span>
        </button>
      </div>
    ) : undefined;

  return (
    <>
      <AppShell
        currentScreen={currentScreen}
        onNavigate={navigate}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
        isRouteLoading={isRouteLoading}
        session={session}
        onUpdateSession={(patch) => setSession((prev) => ({ ...prev, ...patch }))}
        onSwitchSession={(nextSession) => setSession(nextSession)}
        patients={patients}
        onOpenPatient={openPatient}
        onStartConsultation={startConsultation}
        triagePendingCount={triagePendingCount}
        pageTitle={meta.title}
        roleChip={meta.roleChip}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        headerRight={customHeaderRight}
      >
        {currentScreen === 'dashboard-medico' && (
          <DashboardMedicoScreen
            session={session}
            appointments={appointments}
            patients={patients}
            studies={studies}
            searchQuery={searchQuery}
            onOpenPatient={openPatient}
            onStartConsultation={startConsultation}
            onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
            onAddAppointment={handleAddAppointment}
            onUpdateStudyStatus={handleUpdateStudyStatus}
            onNavigate={navigate}
          />
        )}

        {currentScreen === 'dashboard-recepcion' && (
          <DashboardRecepcionScreen
            appointments={appointments}
            searchQuery={searchQuery}
            onUpdateStatus={handleUpdateAppointmentStatus}
            onAddAppointment={handleAddAppointment}
            onOpenPatient={openPatient}
            onNavigate={navigate}
          />
        )}

        {currentScreen === 'agenda-clinica' && (
          <AgendaClinicaScreen
            appointments={appointments}
            searchQuery={searchQuery}
            onOpenPatient={openPatient}
            onStartConsultation={startConsultation}
            onAddAppointment={handleAddAppointment}
          />
        )}

        {currentScreen === 'expediente-paciente' && (
          <ExpedientePacienteScreen
            patients={patients}
            selectedFolio={selectedFolio}
            onSelectFolio={setSelectedFolio}
            studies={studies}
            prescriptions={prescriptions}
            onStartConsultation={startConsultation}
            onNavigate={navigate}
          />
        )}

        {currentScreen === 'consulta-clinica' && (
          <ConsultaClinicaScreen
            patients={patients}
            selectedFolio={selectedFolio}
            onSelectFolio={setSelectedFolio}
            onSaveConsultation={handleSaveConsultation}
            onOpenPatient={openPatient}
            onNavigate={navigate}
          />
        )}

        {currentScreen === 'ordenes-prescripciones' && (
          <OrdenesPrescripcionesScreen
            patients={patients}
            selectedFolio={selectedFolio}
            prescriptions={prescriptions}
            studies={studies}
            searchQuery={searchQuery}
            onAddPrescription={handleAddPrescription}
            onTogglePrescriptionStatus={handleTogglePrescriptionStatus}
            onAddStudy={handleAddStudy}
            onUpdateStudyStatus={handleUpdateStudyStatus}
            onOpenPatient={openPatient}
          />
        )}

        {currentScreen === 'admision-triage' && (
          <AdmisionTriageScreen
            triageCards={triageCards}
            searchQuery={searchQuery}
            onMoveStage={handleMoveTriageStage}
            onAddTriage={handleAddTriage}
            onOpenPatient={openPatient}
            onStartConsultation={startConsultation}
          />
        )}

        {currentScreen === 'hospitalizacion-camas' && (
          <HospitalizacionCamasScreen
            beds={beds}
            searchQuery={searchQuery}
            onUpdateBed={handleUpdateBed}
            onOpenPatient={openPatient}
          />
        )}

        {currentScreen === 'reportes-operativos' && <ReportesOperativosScreen />}

        {currentScreen === 'usuarios-permisos' && (
          <UsuariosPermisosScreen
            staff={staff}
            searchQuery={searchQuery}
            onAddStaff={handleAddStaff}
            onToggleStatus={handleToggleStaffStatus}
          />
        )}

        {currentScreen === 'mapa-modulos' && <MapaModulosScreen onNavigate={navigate} />}
      </AppShell>

      <FullScreenLoaderOverlay
        open={isLoggingOut}
        title="Cerrando sesión"
        subtitle="Guardando estado clínico y protegiendo expedientes…"
      />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
