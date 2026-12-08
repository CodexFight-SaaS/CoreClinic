import React from 'react';
import { motion } from 'motion/react';
import { ScreenId } from '../types/clinical';
import {
  CLINICAL_EASE,
  SectionReveal,
  StaggerContainer,
  staggerItemVariants,
} from '../components/MotionPrimitives';

interface MapaModulosProps {
  onNavigate: (screen: ScreenId) => void;
}

const MODULE_GROUPS: {
  group: string;
  items: { id: ScreenId; code: string; title: string; subtitle: string; icon: string }[];
}[] = [
  {
    group: '01 · Acceso institucional',
    items: [
      {
        id: 'inicio-sesion',
        code: '01.1',
        title: 'Inicio de sesión',
        subtitle: 'Autenticación institucional con selector rápido por rol clínico.',
        icon: 'login',
      },
      {
        id: 'registro-institucional',
        code: '01.2',
        title: 'Registro institucional',
        subtitle: 'Alta inicial de hospital, sede CLUES y administrador.',
        icon: 'domain_add',
      },
    ],
  },
  {
    group: '02 · Paneles operativos',
    items: [
      {
        id: 'dashboard-medico',
        code: '02.1',
        title: 'Dashboard Médico',
        subtitle: 'Mi día, cola de pacientes, carga por hora y resultados nuevos.',
        icon: 'today',
      },
      {
        id: 'dashboard-recepcion',
        code: '02.2',
        title: 'Dashboard de Recepción',
        subtitle: 'Control de llegadas, confirmaciones y registro de citas rápidas.',
        icon: 'support_agent',
      },
    ],
  },
  {
    group: '03 · Atención clínica',
    items: [
      {
        id: 'agenda-clinica',
        code: '03.1',
        title: 'Agenda clínica',
        subtitle: 'Calendario semanal por servicio y programación de citas.',
        icon: 'calendar_month',
      },
      {
        id: 'expediente-paciente',
        code: '03.2',
        title: 'Expediente del paciente',
        subtitle: 'Ficha integral, alergias, signos vitales, historial y estudios.',
        icon: 'folder_shared',
      },
      {
        id: 'consulta-clinica',
        code: '03.3',
        title: 'Consulta clínica',
        subtitle: 'Captura guiada de signos, diagnóstico CIE-10 y nota terapéutica.',
        icon: 'stethoscope',
      },
      {
        id: 'ordenes-prescripciones',
        code: '03.4',
        title: 'Órdenes y prescripciones',
        subtitle: 'Recetas electrónicas y órdenes de laboratorio / imagenología.',
        icon: 'prescriptions',
      },
    ],
  },
  {
    group: '04 · Operación hospitalaria',
    items: [
      {
        id: 'admision-triage',
        code: '04.1',
        title: 'Admisión y triage',
        subtitle: 'Tablero de Urgencias en 3 etapas: Llegada, En triage y Asignado.',
        icon: 'emergency',
      },
      {
        id: 'hospitalizacion-camas',
        code: '04.2',
        title: 'Hospitalización y camas',
        subtitle: 'Censo de camas por piso, ocupación, limpieza y altas médicas.',
        icon: 'bed',
      },
      {
        id: 'reportes-operativos',
        code: '04.3',
        title: 'Reportes operativos',
        subtitle: 'Indicadores de ocupación, consultas, tiempos de espera y CSV.',
        icon: 'bar_chart',
      },
    ],
  },
  {
    group: '05 · Control y seguridad',
    items: [
      {
        id: 'usuarios-permisos',
        code: '05.1',
        title: 'Usuarios y permisos',
        subtitle: 'Directorio de cuentas autorizadas y matriz de mínimo privilegio.',
        icon: 'admin_panel_settings',
      },
    ],
  },
];

export const MapaModulosScreen: React.FC<MapaModulosProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col gap-6">
      <SectionReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] font-medium text-light-primary uppercase tracking-wider">
            Arquitectura · 12 pantallas conectadas
          </span>
          <h1 className="font-headline text-[28px] leading-[36px] font-bold text-light-on-surface tracking-[-0.4px]">
            Mapa de módulos — CoreClinic
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant">
            Hospital General San Ángel · Sede Central CDMX · Selecciona cualquier módulo para navegar directamente.
          </p>
        </div>
      </SectionReveal>

      <div className="flex flex-col gap-6">
        {MODULE_GROUPS.map((section, groupIdx) => (
          <SectionReveal key={section.group} delay={0.05 + groupIdx * 0.05} className="flex flex-col gap-3">
            <h2 className="font-headline text-[16px] font-semibold text-light-on-surface">
              {section.group}
            </h2>
            <StaggerContainer
              delay={0.06 + groupIdx * 0.04}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {section.items.map((item) => (
                <motion.button
                  key={item.id}
                  type="button"
                  variants={staggerItemVariants}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.16, ease: CLINICAL_EASE }}
                  onClick={() => onNavigate(item.id)}
                  className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-5 hover:border-light-primary hover:bg-light-surface-container-low/60 transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-[8px] bg-light-secondary-container text-light-primary inline-flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    </span>
                    <span className="font-mono text-[11px] text-light-on-surface-variant">
                      {item.code}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="font-title text-[15px] font-semibold text-light-on-surface">
                      {item.title}
                    </p>
                    <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                      {item.subtitle}
                    </p>
                  </div>
                </motion.button>
              ))}
            </StaggerContainer>
          </SectionReveal>
        ))}
      </div>
    </div>
  );
};
