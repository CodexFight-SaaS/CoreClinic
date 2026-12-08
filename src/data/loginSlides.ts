export interface LoginSlide {
  id: string;
  title: string;
  alt: string;
  src: string;
  author: string;
  /** Página de la foto en Unsplash. */
  link: string;
}

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&h=750&q=75`;
const page = (id: string) =>
  `https://unsplash.com/photos/${id}?utm_source=coreclinic&utm_medium=referral`;

/** Fotos de uso gratuito (Licencia Unsplash), una por cada área que cubre CoreClinic. */
export const LOGIN_SLIDES: LoginSlide[] = [
  {
    id: 'recepcion',
    title: 'Recepción y admisión',
    alt: 'Mostrador de recepción en el vestíbulo de un hospital',
    src: photo('1519494026892-80bbd2d6fd0d'),
    author: 'Martha Dominguez de Gouveia',
    link: page('nMyM7fxpokE'),
  },
  {
    id: 'consulta',
    title: 'Consulta clínica',
    alt: 'Profesional médico atendiendo a un paciente en su consultorio',
    src: photo('1758691462878-6edc3d3da1be'),
    author: 'Vitaly Gariev',
    link: page('iyeUwItlIPk'),
  },
  {
    id: 'expediente',
    title: 'Expediente electrónico',
    alt: 'Personal médico revisando información en una tableta',
    src: photo('1666886573531-48d2e3c2b684'),
    author: 'Nappy',
    link: page('J5UTvRgse7Q'),
  },
  {
    id: 'signos',
    title: 'Triage y signos vitales',
    alt: 'Toma de presión arterial a una paciente con estetoscopio',
    src: photo('1758691462123-8a17ae95d203'),
    author: 'Vitaly Gariev',
    link: page('NDOYHZ_98Rw'),
  },
  {
    id: 'camas',
    title: 'Hospitalización y camas',
    alt: 'Habitación de hospital con cama disponible y sala para visitas',
    src: photo('1512678080530-7760d81faba6'),
    author: 'Martha Dominguez de Gouveia',
    link: page('KF-h9HMxRKg'),
  },
];
