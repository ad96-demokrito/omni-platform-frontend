import { useCallback, useEffect, useMemo, useState } from 'react';
import { contactFieldsApi } from '../api';
import type { ContactField } from '../types';

export interface ContactFieldsState {
  fields: ContactField[];
  keys: string[];
  /** Defaults by field key. */
  defaults: Record<string, string>;
  error: string | null;
  reload: () => Promise<void>;
}

/** The contact fields of this workspace with their defaults. */
export function useContactFields(): ContactFieldsState {
  const [fields, setFields] = useState<ContactField[]>([]);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setFields(await contactFieldsApi.list());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the contact fields');
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return useMemo(
    () => ({
      fields,
      keys: fields.map((field) => field.key),
      defaults: Object.fromEntries(fields.flatMap((f) => (f.defaultValue ? [[f.key, f.defaultValue]] : []))),
      error,
      reload,
    }),
    [fields, error, reload]
  );
}
