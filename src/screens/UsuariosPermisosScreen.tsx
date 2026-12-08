import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { StaffAccount, StaffRole } from '../types/clinical';
import {
  CLINICAL_EASE,
  SectionReveal,
  StaggerContainer,
  rowItemVariants,
  staggerItemVariants,
} from '../components/MotionPrimitives';
import { ClinicalSpinner } from '../components/FeedbackSystem';

interface UsuariosPermisosProps {
  staff: StaffAccount[];
  searchQuery: string;
  onAddStaff: (account: Omit<StaffAccount, 'id'>) => void;
  onToggleStatus: (id: string) => void;
}

export const UsuariosPermisosScreen: React.FC<UsuariosPermisosProps> = ({
  staff,
  searchQuery,
  onAddStaff,
  onToggleStatus,
}) => {
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<StaffRole>('Médico');
  const [service, setService] = useState('Cardiología');
  const [permExpediente, setPermExpediente] = useState(true);
  const [permAgenda, setPermAgenda] = useState(true);
  const [permOrdenes, setPermOrdenes] = useState(true);
  const [permReportes, setPermReportes] = useState(false);
  const [recentAddedId, setRecentAddedId] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<'Todos' | StaffRole>('Todos');
  const [inviting, setInviting] = useState(false);

  const q = searchQuery.trim().toLowerCase();
  const filtered = staff.filter((u) => {
    const matchRole = roleFilter === 'Todos' || u.role === roleFilter;
    const matchQ =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q) ||
      u.service.toLowerCase().includes(q);
    return matchRole && matchQ;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || inviting) return;
    setInviting(true);
    window.setTimeout(() => {
      onAddStaff({
        name: name.trim(),
        email: email.trim(),
        role,
        service,
        status: 'Invitado',
        permissions: {
          expediente: permExpediente,
          agenda: permAgenda,
          ordenes: permOrdenes,
          reportes: permReportes,
        },
      });
      setInviting(false);
      setRecentAddedId(email.trim());
      setName('');
      setEmail('');
    }, 480);
  };

  const roleCards: { label: string; roleKey: StaffRole; count: number }[] = [
    { label: 'Médicos', roleKey: 'Médico', count: 17 + staff.filter((u) => u.role === 'Médico').length },
    { label: 'Enfermería', roleKey: 'Enfermería', count: 13 + staff.filter((u) => u.role === 'Enfermería').length },
    { label: 'Recepción', roleKey: 'Recepción', count: 5 + staff.filter((u) => u.role === 'Recepción').length },
    { label: 'Dirección', roleKey: 'Dirección', count: 1 + staff.filter((u) => u.role === 'Dirección').length },
    { label: 'Administración', roleKey: 'Administración', count: 2 + staff.filter((u) => u.role === 'Administración').length },
  ];

  return (
    <>
      {/* Resumen de roles activos (clic para filtrar directorio) */}
      <StaggerContainer
        as="section"
        delay={0.04}
        className="grid grid-cols-2 lg:grid-cols-5 gap-4"
      >
        {roleCards.map((rc) => {
          const active = roleFilter === rc.roleKey;
          return (
            <motion.button
              key={rc.label}
              type="button"
              variants={staggerItemVariants}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.16, ease: CLINICAL_EASE }}
              onClick={() => setRoleFilter(active ? 'Todos' : rc.roleKey)}
              className={`text-left bg-light-surface-container-lowest border rounded-[12px] p-4 flex flex-col gap-1 transition-colors ${
                active
                  ? 'border-light-primary ring-1 ring-light-primary'
                  : 'border-light-outline-variant hover:border-light-primary/60'
              }`}
            >
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                {rc.label}
              </span>
              <p className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
                {rc.count} activos
              </p>
            </motion.button>
          );
        })}
      </StaggerContainer>

      {/* Grilla: Tabla de usuarios + Panel de registro / matriz de permisos */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <SectionReveal
          delay={0.12}
          className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] overflow-hidden"
        >
          <header className="px-6 py-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
              Directorio de cuentas autorizadas
            </h2>
            <span className="font-mono text-[11px] text-light-on-surface-variant">Sede Central</span>
          </header>

          <div className="overflow-x-auto">
            <table className="stack-table w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-[12px] font-semibold text-light-on-surface-variant"
                  >
                    Usuario
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-[12px] font-semibold text-light-on-surface-variant"
                  >
                    Rol
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-[12px] font-semibold text-light-on-surface-variant"
                  >
                    Servicio
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 font-label text-[12px] font-semibold text-light-on-surface-variant"
                  >
                    Estado
                  </th>
                </tr>
              </thead>
              <StaggerContainer
                as="tbody"
                delay={0.14}
                className="divide-y divide-light-outline-variant"
              >
                {filtered.map((user) => {
                  const isHighlighted = recentAddedId === user.email;
                  return (
                    <motion.tr
                      key={user.id}
                      layout
                      variants={rowItemVariants}
                      className={
                        isHighlighted
                          ? 'bg-light-secondary-container/60 transition-colors'
                          : 'hover:bg-light-surface-container-low transition-colors'
                      }
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-label text-[13px] font-semibold text-light-on-surface">
                          {user.name}
                        </p>
                        <p className="font-body text-[12px] text-light-on-surface-variant">
                          {user.email}
                        </p>
                      </td>
                      <td data-label="Rol" className="px-4 py-3.5 font-body text-[13px] text-light-on-surface">
                        {user.role}
                      </td>
                      <td data-label="Servicio" className="px-4 py-3.5 font-body text-[13px] text-light-on-surface-variant">
                        {user.service}
                      </td>
                      <td data-label="Estado" className="px-4 py-3.5">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onToggleStatus(user.id)}
                          title="Haz clic para alternar estado"
                          className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            user.status === 'Activo'
                              ? 'bg-success-container text-on-success-container'
                              : user.status === 'Invitado'
                                ? 'bg-warning-container text-on-warning-container'
                                : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          {user.status}
                        </motion.button>
                      </td>
                    </motion.tr>
                  );
                })}
              </StaggerContainer>
            </table>
          </div>
        </SectionReveal>

        {/* Formulario de alta de usuario + permisos por rol */}
        <SectionReveal
          delay={0.18}
          className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-6 flex flex-col gap-4"
        >
          <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
              Alta de usuario y rol
            </h2>
            <span className="font-mono text-[11px] font-medium text-light-primary">
              Mínimo privilegio
            </span>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface">
                Nombre completo
              </span>
              <input
                ref={nameInputRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Dr. Héctor Iván Navarro"
                required
                className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface">
                Correo institucional
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hector.navarro@hospitalsanangel.mx"
                required
                className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  Rol asignado
                </span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as StaffRole)}
                  className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[13px] text-light-on-surface"
                >
                  <option value="Médico">Médico</option>
                  <option value="Enfermería">Enfermería</option>
                  <option value="Recepción">Recepción</option>
                  <option value="Dirección">Dirección</option>
                  <option value="Administración">Administración</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface">
                  Servicio
                </span>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[13px] text-light-on-surface"
                >
                  <option value="Cardiología">Cardiología</option>
                  <option value="Medicina Interna">Medicina Interna</option>
                  <option value="Urgencias">Urgencias</option>
                  <option value="Admisión">Admisión</option>
                </select>
              </label>
            </div>

            <div className="border-t border-light-outline-variant pt-3 mt-1 flex flex-col gap-1.5">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant uppercase tracking-wider">
                Permisos por módulo
              </span>

              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span className="font-body text-[13px] text-light-on-surface">
                  Expediente clínico y notas
                </span>
                <input
                  type="checkbox"
                  checked={permExpediente}
                  onChange={(e) => setPermExpediente(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
              </label>

              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span className="font-body text-[13px] text-light-on-surface">Agenda y citas</span>
                <input
                  type="checkbox"
                  checked={permAgenda}
                  onChange={(e) => setPermAgenda(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
              </label>

              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span className="font-body text-[13px] text-light-on-surface">
                  Órdenes y prescripciones
                </span>
                <input
                  type="checkbox"
                  checked={permOrdenes}
                  onChange={(e) => setPermOrdenes(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
              </label>

              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span className="font-body text-[13px] text-light-on-surface">
                  Reportes y auditoría
                </span>
                <input
                  type="checkbox"
                  checked={permReportes}
                  onChange={(e) => setPermReportes(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
              </label>
            </div>

            <motion.button
              type="submit"
              disabled={inviting}
              whileHover={inviting ? undefined : { y: -1 }}
              whileTap={inviting ? undefined : { scale: 0.99 }}
              className="mt-1 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors disabled:opacity-75"
            >
              {inviting && <ClinicalSpinner size="sm" />}
              <span>{inviting ? 'Enviando invitación…' : 'Enviar invitación y asignar rol'}</span>
            </motion.button>
          </form>
        </SectionReveal>
      </section>
    </>
  );
};
