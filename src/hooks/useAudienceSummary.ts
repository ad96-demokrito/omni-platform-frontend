import { useEffect, useState } from 'react';
import { campaignsApi } from '../api';
import type { AudienceSummary, CampaignAudience } from '../types';
import { useDebounce } from './useDebounce';

export interface AudienceSummaryState {
  /** Null while nothing is selected, while counting, and after an error. */
  summary: AudienceSummary | null;
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

/** Asks the server how many contacts an audience has. Pass null while nothing is selected. */
export function useAudienceSummary(channelId: string, audience: CampaignAudience | null): AudienceSummaryState {
  const requestKey = channelId && audience ? JSON.stringify({ channelId, audience }) : '';
  const debouncedKey = useDebounce(requestKey);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; summary?: AudienceSummary; error?: string }>({ key: '' });

  useEffect(() => {
    if (!debouncedKey) return;
    let isCurrent = true;
    campaignsApi
      .countAudience(JSON.parse(debouncedKey))
      .then((summary) => isCurrent && setResult({ key: debouncedKey, summary }))
      .catch((err) => {
        if (!isCurrent) return;
        setResult({ key: debouncedKey, error: err instanceof Error ? err.message : 'Could not count the contacts' });
      });
    return () => {
      isCurrent = false;
    };
  }, [debouncedKey, attempt]);

  const isAnswered = result.key === requestKey;
  return {
    summary: (requestKey && isAnswered && result.summary) || null,
    isLoading: Boolean(requestKey) && !isAnswered,
    error: (requestKey && isAnswered && result.error) || null,
    retry: () => {
      setResult({ key: '' });
      setAttempt((n) => n + 1);
    },
  };
}
