// T020: Validation Context for managing form validation state

'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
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

interface ValidationContextValue {
  validationState: ValidationState;
  registerValidator: (fieldId: string, validator: ValidatorFunction) => void;
  validate: (fieldId: string, value: unknown) => ValidationError | null;
  markAsTouched: (fieldId: string) => void;
  resetValidation: () => void;
}

const ValidationContext = createContext<ValidationContextValue | null>(null);

const initialState: ValidationState = {
  fields: {},
  formState: {
    isValid: false,
    isDirty: false,
    isSubmitting: false,
  },
};

export function ValidationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ValidationState>(initialState);
  const [validators, setValidators] = useState<Record<string, ValidatorFunction>>({});

  const registerValidator = useCallback((fieldId: string, validator: ValidatorFunction) => {
    setValidators((prev) => ({ ...prev, [fieldId]: validator }));
  }, []);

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

  const resetValidation = useCallback(() => {
    setState(initialState);
  }, []);

  return (
    <ValidationContext.Provider
      value={{
        validationState: state,
        registerValidator,
        validate,
        markAsTouched,
        resetValidation,
      }}
    >
      {children}
    </ValidationContext.Provider>
  );
}

export function useValidation() {
  const context = useContext(ValidationContext);
  if (!context) {
    throw new Error('useValidation must be used within ValidationProvider');
  }
  return context;
}
