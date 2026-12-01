"use client";

import React, { useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Description,
  FieldError,
  InputGroup,
  Label,
  TextField,
} from "@heroui/react";
import { AlertCircle, Eye, EyeOff } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export function ClinicField({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  description,
  placeholder,
  autoComplete,
  required,
  inputMode,
  enterKeyHint,
  spellCheck,
  autoCapitalize,
  autoCorrect,
  minLength,
  maxLength,
  icon: Icon,
  endContent,
  className,
}: {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  description?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  enterKeyHint?: React.InputHTMLAttributes<HTMLInputElement>["enterKeyHint"];
  spellCheck?: boolean;
  autoCapitalize?: string;
  autoCorrect?: string;
  minLength?: number;
  maxLength?: number;
  icon?: React.ElementType;
  endContent?: React.ReactNode;
  className?: string;
}) {
  const isPassword = type === "password";
  const [showPassword, setShowPassword] = useState(false);
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;
  const hasError = Boolean(error);

  return (
    <TextField
      name={name}
      fullWidth
      isRequired={required}
      isInvalid={hasError}
      value={value}
      onChange={onChange}
      className={cn("group/field w-full gap-1.5", className)}
    >
      <Label
        className={cn(
          "inline-flex items-center gap-1 text-[0.75rem] font-semibold tracking-[0.015em]",
          "transition-colors duration-200",
          hasError
            ? "text-danger"
            : "text-text-secondary group-focus-within/field:text-primary"
        )}
      >
        {label}
      </Label>

      <InputGroup
        fullWidth
        className={cn(
          "clinic-input-group min-h-12 w-full rounded-[10px] border bg-surface/95 shadow-sm sm:min-h-[2.875rem]",
          "transition-[border-color,background-color,box-shadow] duration-200 ease-out",
          hasError
            ? "border-danger/70 bg-critical-tint/20 ring-0 focus-within:border-danger focus-within:bg-surface focus-within:ring-[3px] focus-within:ring-danger/15"
            : "border-border-strong/80 hover:border-border-strong hover:bg-surface focus-within:border-primary focus-within:bg-surface focus-within:ring-[3px] focus-within:ring-primary/15"
        )}
      >
        {Icon ? (
          <InputGroup.Prefix className="pointer-events-none pl-3.5 pr-2">
            <Icon
              className={cn(
                "size-[1.0625rem] shrink-0 transition-colors duration-200",
                hasError
                  ? "text-danger"
                  : "text-text-tertiary group-focus-within/field:text-primary"
              )}
            />
          </InputGroup.Prefix>
        ) : null}

        <InputGroup.Input
          type={resolvedType}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          enterKeyHint={enterKeyHint}
          spellCheck={spellCheck}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          minLength={minLength}
          maxLength={maxLength}
          className={cn(
            "min-h-12 w-full bg-transparent text-base leading-normal text-text-primary placeholder:text-text-tertiary/75 sm:min-h-[2.875rem] sm:text-[0.9375rem]",
            Icon ? "pl-0" : "pl-3.5",
            isPassword || endContent ? "pr-1" : "pr-3.5"
          )}
        />

        {isPassword ? (
          <InputGroup.Suffix className="pr-1.5">
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-pressed={showPassword}
              aria-label={
                showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
              title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className={cn(
                "grid size-9 cursor-pointer place-items-center rounded-[7px] text-text-tertiary",
                "transition-colors duration-150 hover:bg-surface-muted hover:text-heading",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
              )}
            >
              {showPassword ? (
                <EyeOff className="size-[1.0625rem]" />
              ) : (
                <Eye className="size-[1.0625rem]" />
              )}
            </button>
          </InputGroup.Suffix>
        ) : endContent ? (
          <InputGroup.Suffix className="pr-2.5">{endContent}</InputGroup.Suffix>
        ) : null}
      </InputGroup>

      {description && !error ? (
        <Description className="text-[0.75rem] leading-snug text-text-tertiary">
          {description}
        </Description>
      ) : null}

      {error ? (
        <FieldError className="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-danger">
          <AlertCircle className="size-3.5 shrink-0" />
          <span>{error}</span>
        </FieldError>
      ) : null}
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
    <Checkbox
      name={name}
      isSelected={isSelected}
      onChange={onChange}
      className="items-start"
    >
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
    <Alert status={status} className="rounded-[10px]">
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
  className,
}: {
  children: React.ReactNode;
  pending?: boolean;
  className?: string;
}) {
  return (
    <Button
      type="submit"
      variant="primary"
      size="lg"
      fullWidth
      isPending={pending}
      className={cn(
        "apple-press min-h-12 font-semibold shadow-sm transition-shadow duration-200 hover:shadow-e2",
        className
      )}
    >
      {children}
    </Button>
  );
}
