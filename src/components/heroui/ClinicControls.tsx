"use client";

import React from "react";
import {
  Alert,
  Button,
  Checkbox,
  Description,
  FieldError,
  Input,
  Label,
  TextField,
} from "@heroui/react";

export function ClinicField({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  autoComplete,
  required,
  inputMode,
}: {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <TextField
      name={name}
      fullWidth
      isRequired={required}
      isInvalid={Boolean(error)}
      value={value}
      onChange={onChange}
      className="w-full gap-1.5"
    >
      <Label className="text-xs font-semibold tracking-wide text-text-secondary">
        {label}
      </Label>
      <Input
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
      />
      {error ? <FieldError>{error}</FieldError> : null}
    </TextField>
  );
}

export function ClinicCheck({
  name,
  isSelected,
  onChange,
  children,
  description,
}: {
  name?: string;
  isSelected: boolean;
  onChange: (selected: boolean) => void;
  children: React.ReactNode;
  description?: string;
}) {
  return (
    <Checkbox name={name} isSelected={isSelected} onChange={onChange}>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        <span className="text-xs leading-snug text-text-primary">{children}</span>
      </Checkbox.Content>
      {description ? (
        <Description className="text-xs text-text-tertiary">
          {description}
        </Description>
      ) : null}
    </Checkbox>
  );
}

export function ClinicNotice({
  status,
  children,
}: {
  status: "danger" | "success" | "accent";
  children: React.ReactNode;
}) {
  return (
    <Alert status={status}>
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>{children}</Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

export function ClinicSubmit({
  children,
  pending,
}: {
  children: React.ReactNode;
  pending?: boolean;
}) {
  return (
    <Button type="submit" variant="primary" size="lg" fullWidth isPending={pending}>
      {children}
    </Button>
  );
}
