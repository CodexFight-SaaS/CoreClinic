import React from 'react';
import { motion } from 'motion/react';
import { CLINICAL_EASE } from './MotionPrimitives';

/**
 * Isotipo de CoreClinic: la "C" rodea una cruz clínica (el núcleo, "core") cuyo
 * brazo derecho sale por la abertura hacia el resto de la operación.
 */
export const CoreClinicMark: React.FC<{
  className?: string;
  /** `brand` para usarlo sobre el panel verde institucional. */
  tone?: 'auto' | 'brand';
  animated?: boolean;
}> = ({ className = 'w-9 h-9', tone = 'auto', animated = false }) => {
  const ring = tone === 'brand' ? 'var(--color-brand-ink)' : 'var(--color-light-primary)';
  const core = tone === 'brand' ? 'var(--brand-core-on-panel)' : 'var(--brand-core)';
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
      <motion.path
        d="M36.63 12.62A17 17 0 1 0 36.63 35.38"
        stroke={ring}
        strokeWidth={6}
        strokeLinecap="round"
        initial={animated ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: CLINICAL_EASE }}
      />
      <motion.path
        d="M22.5 15h3a1.5 1.5 0 0 1 1.5 1.5V21h16.5a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5H27v4.5a1.5 1.5 0 0 1-1.5 1.5h-3a1.5 1.5 0 0 1-1.5-1.5V27h-4.5a1.5 1.5 0 0 1-1.5-1.5v-3a1.5 1.5 0 0 1 1.5-1.5H21v-4.5a1.5 1.5 0 0 1 1.5-1.5Z"
        fill={core}
        initial={animated ? { opacity: 0, x: -5 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, delay: animated ? 0.35 : 0, ease: CLINICAL_EASE }}
      />
    </svg>
  );
};

export const CoreClinicLogo: React.FC<{
  tone?: 'auto' | 'brand';
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  animated?: boolean;
}> = ({ tone = 'auto', size = 'md', subtitle, animated }) => {
  const dims = {
    sm: { mark: 'w-7 h-7', text: 'text-[17px]' },
    md: { mark: 'w-9 h-9', text: 'text-[20px]' },
    lg: { mark: 'w-12 h-12', text: 'text-[27px]' },
  }[size];
  return (
    <span className="inline-flex items-center gap-2.5 min-w-0">
      <CoreClinicMark className={dims.mark} tone={tone} animated={animated} />
      <span className="min-w-0 flex flex-col">
        <span
          className={`font-headline font-extrabold leading-none tracking-[-0.035em] ${dims.text} ${
            tone === 'brand' ? 'text-brand-ink' : 'text-light-on-surface'
          }`}
        >
          Core
          <span className={tone === 'brand' ? 'text-brand-muted' : 'text-light-primary'}>Clinic</span>
        </span>
        {subtitle && (
          <span
            className={`font-body text-[12px] leading-tight mt-1 truncate ${
              tone === 'brand' ? 'text-brand-muted' : 'text-light-on-surface-variant'
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};

/**
 * Logo oficial de CodexFight. Se usa como máscara para que tome el color del
 * texto y funcione igual en tema claro y oscuro.
 */
export const CodexFightLogo: React.FC<{ className?: string }> = ({ className = 'w-28' }) => (
  <span role="img" aria-label="CodexFight" className={`codexfight-logo ${className}`} />
);

export const CodexFightCredit: React.FC<{ className?: string; logoClassName?: string }> = ({
  className = '',
  logoClassName = 'w-24',
}) => (
  <span className={`inline-flex items-center gap-2 font-body text-[11px] ${className}`}>
    <span className="whitespace-nowrap">Un producto de</span>
    <CodexFightLogo className={logoClassName} />
  </span>
);
