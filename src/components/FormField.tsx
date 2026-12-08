import React from 'react';
import { Checkbox, InputGroup, Label, TextField } from '@heroui/react';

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
}) => (
  <div className="relative">
    <TextField
      fullWidth
      type={type}
      value={value}
      onChange={onChange}
      isRequired={isRequired}
      autoComplete={autoComplete}
      className="gap-1.5"
    >
      <Label className="font-label text-[12px] font-semibold text-light-on-surface">{label}</Label>
      <InputGroup fullWidth className="h-11">
        {icon && (
          <InputGroup.Prefix className="border-0 pr-2.5">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[18px] text-light-outline"
            >
              {icon}
            </span>
          </InputGroup.Prefix>
        )}
        <InputGroup.Input
          inputMode={type === 'email' ? 'email' : undefined}
          className={mono ? 'font-mono text-[13px]' : 'font-body text-[14px]'}
        />
      </InputGroup>
    </TextField>
    {action && <div className="absolute right-0 top-0">{action}</div>}
  </div>
);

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
