import { useCallback, useEffect, useRef, useState } from 'react';
import { templateDraftsApi } from '../api';
import { ApiError } from '../api/client';
import type { SavedTemplateDraft, TemplateDraftContent } from '../types';
import { useDebounce } from './useDebounce';

const SAVE_DELAY_MS = 1000;

export type SaveState = 'saved' | 'saving' | 'failed' | 'conflict';

export interface DraftAutosave {
  state: SaveState;
  error: string | null;
  /** Saves what is pending. Returns the saved version, or null when it could not be saved. */
  flush: () => Promise<number | null>;
}

/** Saves a template draft while it is edited, one request at a time. Stops when someone else changed the draft. */
export function useDraftAutosave(draft: SavedTemplateDraft, content: TemplateDraftContent, isEnabled: boolean): DraftAutosave {
  const json = JSON.stringify(content);
  const debouncedJson = useDebounce(json, SAVE_DELAY_MS);
  const latest = useRef(json);
  latest.current = json;
  const saved = useRef(json);
  const version = useRef(draft.version);
  const running = useRef<Promise<number | null> | null>(null);
  const isStopped = useRef(!isEnabled);
  const [state, setState] = useState<SaveState>('saved');
  const [error, setError] = useState<string | null>(null);

  const save = useCallback(async (): Promise<number | null> => {
    while (latest.current !== saved.current) {
      if (isStopped.current) return null;
      const sending = latest.current;
      setState('saving');
      try {
        const result = await templateDraftsApi.save(draft.id, version.current, JSON.parse(sending));
        version.current = result.version;
        saved.current = sending;
      } catch (err) {
        const isConflict = err instanceof ApiError && (err.status === 409 || err.status === 404);
        isStopped.current = isConflict;
        setState(isConflict ? 'conflict' : 'failed');
        setError(err instanceof Error ? err.message : 'Could not save the draft');
        return null;
      }
    }
    setState('saved');
    setError(null);
    return version.current;
  }, [draft.id]);

  const flush = useCallback((): Promise<number | null> => {
    running.current ??= save().finally(() => {
      running.current = null;
    });
    return running.current;
  }, [save]);

  useEffect(() => {
    if (debouncedJson !== saved.current && !isStopped.current) void flush();
  }, [debouncedJson, flush]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (latest.current !== saved.current && !isStopped.current) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      // Leaving for another page of the app: the last words are saved too.
      if (latest.current !== saved.current && !isStopped.current) void flush();
    };
  }, [flush]);

  return { state: state === 'saved' && json !== saved.current && isEnabled ? 'saving' : state, error, flush };
}
