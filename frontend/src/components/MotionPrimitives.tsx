import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, Variants } from 'motion/react';
import { Modal } from '@heroui/react';

export const CLINICAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/*
 * Las secciones se revelan según el sentido del scroll: `hidden` espera por debajo
 * de la pantalla y sube; `above` ya salió por arriba y vuelve a bajar.
 */
export const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  above: { opacity: 0, y: -18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.32,
      delay,
      ease: CLINICAL_EASE,
    },
  }),
};

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  above: { opacity: 0 },
  visible: (delayChildren = 0.04) => ({
    opacity: 1,
    transition: {
      delayChildren,
      staggerChildren: 0.045,
    },
  }),
};

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  above: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: CLINICAL_EASE,
    },
  },
};

export const rowItemVariants: Variants = {
  hidden: { opacity: 0, x: -6 },
  above: { opacity: 0, x: -6 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.24,
      ease: CLINICAL_EASE,
    },
  },
};

type RevealState = 'hidden' | 'visible' | 'above';

/** Estado de revelado bidireccional. El retraso solo se aplica en la primera aparición. */
const useScrollReveal = (delay: number) => {
  const [state, setState] = useState<RevealState>('hidden');
  const seen = useRef(false);
  return {
    initial: 'hidden' as const,
    animate: state,
    custom: seen.current && state !== 'visible' ? 0 : delay,
    onViewportEnter: () => setState('visible'),
    onViewportLeave: (entry: IntersectionObserverEntry | null) => {
      // Sin caja visible (pestaña oculta o contenedor colapsado) no hay sentido de scroll.
      if (!entry || entry.boundingClientRect.height === 0) return;
      seen.current = true;
      setState(entry.boundingClientRect.top < 0 ? 'above' : 'hidden');
    },
  };
};

/**
 * Controla la interfaz según el scroll: se oculta al bajar para dar espacio al
 * contenido y regresa en cuanto se sube.
 */
export const useScrollChrome = () => {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [canGoTop, setCanGoTop] = useState(false);
  const anchor = useRef(0);

  useMotionValueEvent(scrollY, 'change', (y) => {
    setScrolled(y > 8);
    setCanGoTop(y > 480);
    const delta = y - anchor.current;
    if (y < 72) {
      setHidden(false);
      anchor.current = y;
    } else if (Math.abs(delta) > 10) {
      setHidden(delta > 0);
      anchor.current = y;
    }
  });

  return { hidden, scrolled, canGoTop };
};

interface SectionRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const SectionReveal: React.FC<SectionRevealProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const reveal = useScrollReveal(delay);
  return (
    <motion.div variants={sectionVariants} {...reveal} className={className}>
      {children}
    </motion.div>
  );
};

interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'section' | 'tbody' | 'ol' | 'ul';
}

export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  className = '',
  delay = 0.04,
  as = 'div',
}) => {
  const Component = motion[as];
  const reveal = useScrollReveal(delay);
  return (
    <Component variants={staggerContainerVariants} {...reveal} className={className}>
      {children}
    </Component>
  );
};

interface AnimatedModalProps {
  open: boolean;
  onClose: () => void;
  /** Nombre que anuncian los lectores de pantalla. */
  label: string;
  children: React.ReactNode;
  maxWidth?: string;
}

/** Modal de HeroUI: atrapa el foco, cierra con Esc y sube desde abajo en teléfono. */
export const AnimatedModal: React.FC<AnimatedModalProps> = ({
  open,
  onClose,
  label,
  children,
  maxWidth = 'max-w-md',
}) => {
  // Conserva el último contenido mientras corre la animación de salida.
  const lastChildren = useRef(children);
  if (open) lastChildren.current = children;

  return (
    <Modal.Backdrop
      isOpen={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Modal.Container scroll="outside" className="p-3 sm:p-6 sm:w-full">
        <Modal.Dialog
          aria-label={label}
          className={`p-0 bg-transparent shadow-none rounded-[16px] mx-auto ${maxWidth}`}
        >
          {open ? children : lastChildren.current}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
};
