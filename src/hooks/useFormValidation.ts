// T012: Form validation hook

'use client';

import { useState, useCallback } from 'react';
import type { ValidationError } from '@/src/lib/validation/errorMessages';

interface FieldValidation {
  status: 'pristine' | 'valid' | 'invalid';
  value: unknown;
  error: ValidationError | null;
  touched: boolean;
}

interface ValidationState {
  fields: Record<string, FieldValidation>;
  formState: {
    isValid: boolean;
    isDirty: boolean;
    isSubmitting: boolean;
  };
}

type ValidatorFunction = (value: unknown) => ValidationError | null;

interface UseFormValidationOptions {
  validators: Record<string, ValidatorFunction>;
  onSubmit?: (values: Record<string, unknown>) => void | Promise<void>;
}

/**
 * Hook for managing form validation state
 * @param options Validation configuration
 * @returns Validation state and methods
 */
export function useFormValidation({ validators, onSubmit }: UseFormValidationOptions) {
  const [state, setState] = useState<ValidationState>({
    fields: {},
    formState: {
      isValid: false,
      isDirty: false,
      isSubmitting: false,
    },
  });

  const validate = useCallback(
    (fieldId: string, value: unknown): ValidationError | null => {
      const validator = validators[fieldId];
      if (!validator) return null;

      const error = validator(value);

      setState((prev) => ({
        ...prev,
        fields: {
          ...prev.fields,
          [fieldId]: {
            value,
            status: error ? 'invalid' : 'valid',
            error,
            touched: prev.fields[fieldId]?.touched || false,
          },
        },
        formState: {
          ...prev.formState,
          isDirty: true,
        },
      }));

      return error;
    },
    [validators]
  );

  const markAsTouched = useCallback((fieldId: string) => {
    setState((prev) => ({
      ...prev,
      fields: {
        ...prev.fields,
        [fieldId]: {
          ...prev.fields[fieldId],
          touched: true,
        },
      },
    }));
  }, []);

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();

      // Validate all fields
      const fieldIds = Object.keys(validators);
      const errors: Record<string, ValidationError | null> = {};

      fieldIds.forEach((fieldId) => {
        const value = state.fields[fieldId]?.value;
        const error = validate(fieldId, value);
        errors[fieldId] = error;
      });

      const hasErrors = Object.values(errors).some((error) => error !== null);

      if (hasErrors) {
        // Focus first invalid field
        const firstErrorField = fieldIds.find((id) => errors[id] !== null);
        if (firstErrorField) {
          const element = document.getElementById(firstErrorField);
          element?.focus();
        }
        return;
      }

      // Submit form
      if (onSubmit) {
        setState((prev) => ({
          ...prev,
          formState: {
            ...prev.formState,
            isSubmitting: true,
          },
        }));

        try {
          const values = Object.entries(state.fields).reduce(
            (acc, [key, field]) => ({
              ...acc,
              [key]: field.value,
            }),
            {}
          );

          await onSubmit(values);
        } finally {
          setState((prev) => ({
            ...prev,
            formState: {
              ...prev.formState,
              isSubmitting: false,
            },
          }));
        }
      }
    },
    [state.fields, validators, validate, onSubmit]
  );

  const resetValidation = useCallback(() => {
    setState({
      fields: {},
      formState: {
        isValid: false,
        isDirty: false,
        isSubmitting: false,
      },
    });
  }, []);

  return {
    validationState: state,
    validate,
    markAsTouched,
    handleSubmit,
    resetValidation,
  };
}
