import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Checkbox, InputGroup, Label, TextField } from '@heroui/react';
import { CLINICAL_EASE } from './MotionPrimitives';

const CHAR_STAGGER = 0.014;
const CHAR_DURATION = 0.26;

interface Swap {
  id: number;
  from: string;
  to: string;
}

/**
 * Anima el cambio de valor cuando cambia `swapKey`. El campo real ya tiene el
 * valor nuevo desde el primer instante; solo se anima una copia visual encima.
 */
const useValueSwap = (value: string, swapKey: string | undefined, delay: number) => {
  const reduceMotion = useReducedMotion();
  const [swap, setSwap] = useState<Swap | null>(null);
  const lastKey = useRef(swapKey);
  const lastValue = useRef(value);
  const counter = useRef(0);

  useLayoutEffect(() => {
    if (lastKey.current === swapKey) return;
    lastKey.current = swapKey;
    if (reduceMotion) return;
    counter.current += 1;
    setSwap({ id: counter.current, from: lastValue.current, to: value });
  }, [swapKey, value, reduceMotion]);

  useEffect(() => {
    lastValue.current = value;
  }, [value]);

  useEffect(() => {
    if (!swap) return;
    const seconds = delay + 0.1 + swap.to.length * CHAR_STAGGER + CHAR_DURATION;
    const timer = window.setTimeout(() => setSwap(null), seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [swap, delay]);

  return { swap, cancel: () => setSwap(null) };
};

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password';
  icon?: string;
  autoComplete?: string;
  isRequired?: boolean;
  mono?: boolean;
  /** Acción alineada a la derecha de la etiqueta. */
  action?: React.ReactNode;
  /** Al cambiar, el valor anterior sale y el nuevo se escribe con animación. */
  swapKey?: string;
  swapDelay?: number;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChange,
  type = 'text',
  icon,
  autoComplete,
  isRequired,
  mono,
  action,
  swapKey,
  swapDelay = 0,
}) => {
  const { swap, cancel } = useValueSwap(value, swapKey, swapDelay);
  const isPassword = type === 'password';
  // Nunca se copia la contraseña al texto visible, solo su longitud.
  const display = (text: string) => (isPassword ? '•'.repeat(text.length) : text);

  return (
    <div className="relative">
      <TextField
        fullWidth
        type={type}
        value={value}
        onChange={(next) => {
          cancel();
          onChange(next);
        }}
        isRequired={isRequired}
        autoComplete={autoComplete}
        className="gap-1.5"
      >
        <Label className="font-label text-[12px] leading-[18px] font-semibold text-light-on-surface">
          {label}
        </Label>
        <InputGroup fullWidth className="relative h-11">
          {swap && (
            <motion.span
              key={`ring-${swap.id}`}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.8, delay: swapDelay, ease: 'easeOut' }}
              className="pointer-events-none absolute -inset-px rounded-[10px] ring-2 ring-light-primary/70 bg-light-primary/5"
            />
          )}
          {icon && (
            <InputGroup.Prefix className="border-0 pr-2.5">
              <motion.span
                key={swap ? `icon-${swap.id}` : 'icon'}
                aria-hidden="true"
                initial={swap ? { scale: 0.6, rotate: -14 } : false}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 14, delay: swapDelay }}
                className={`material-symbols-outlined text-[18px] transition-colors ${
                  swap ? 'text-light-primary' : 'text-light-outline'
                }`}
              >
                {icon}
              </motion.span>
            </InputGroup.Prefix>
          )}
          <div className="relative flex flex-1 min-w-0 self-stretch">
            <InputGroup.Input
              inputMode={type === 'email' ? 'email' : undefined}
              onFocus={cancel}
              className={`w-full min-w-0 ${mono ? 'font-mono text-[13px]' : 'font-body text-[14px]'} ${
                swap ? 'text-transparent' : ''
              }`}
            />
            {swap && (
              <span
                key={swap.id}
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 overflow-hidden whitespace-pre font-body text-[16px] sm:text-[14px] text-light-on-surface ${
                  icon ? '' : 'pl-3'
                }`}
              >
                <motion.span
                  initial={{ opacity: 1, y: 0 }}
                  animate={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.16, delay: swapDelay, ease: 'easeIn' }}
                  className="absolute inset-y-0 flex items-center"
                >
                  {display(swap.from)}
                </motion.span>
                <span className="absolute inset-y-0 flex items-center">
                  {[...display(swap.to)].map((char, index) => (
                    <motion.span
                      key={index}
                      initial={isPassword ? { opacity: 0, scale: 0 } : { opacity: 0, y: 12 }}
                      animate={isPassword ? { opacity: 1, scale: 1 } : { opacity: 1, y: 0 }}
                      transition={{
                        duration: CHAR_DURATION,
                        delay: swapDelay + 0.1 + index * CHAR_STAGGER,
                        ease: CLINICAL_EASE,
                      }}
                      className="inline-block"
                    >
                      {char}
                    </motion.span>
                  ))}
                </span>
              </span>
            )}
          </div>
        </InputGroup>
      </TextField>
      {action && <div className="absolute right-0 top-0 leading-[18px]">{action}</div>}
    </div>
  );
};

export const FormCheckbox: React.FC<{
  isSelected: boolean;
  onChange: (selected: boolean) => void;
  isRequired?: boolean;
  children: React.ReactNode;
}> = ({ isSelected, onChange, isRequired, children }) => (
  <Checkbox isSelected={isSelected} onChange={onChange} isRequired={isRequired}>
    <Checkbox.Content className="items-start gap-2.5 font-body text-[12px] leading-[18px] font-normal text-light-on-surface-variant">
      <Checkbox.Control className="mt-px rounded-[5px] before:rounded-[4px]">
        <Checkbox.Indicator />
      </Checkbox.Control>
      <span>{children}</span>
    </Checkbox.Content>
  </Checkbox>
);
