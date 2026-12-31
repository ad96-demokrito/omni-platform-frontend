import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Users } from 'lucide-react';
import type { CampaignAudience } from '../../types';
import type { AudienceSummaryState } from '../../hooks/useAudienceSummary';
import { cn } from '../../lib/utils';
import { Button } from '../common/Button';
import { Spinner } from '../common/Tabs';
import { ContactPicker } from './ContactPicker';

export interface AudienceSelection {
  mode: CampaignAudience['mode'];
  tags: string[];
  contactIds: string[];
}

/** The rule to send to the server, or null while nothing is selected. */
export function toCampaignAudience({ mode, tags, contactIds }: AudienceSelection): CampaignAudience | null {
  if (mode === 'all') return { mode };
  if (mode === 'tags') return tags.length > 0 ? { mode, tags } : null;
  return contactIds.length > 0 ? { mode, contactIds } : null;
}

const MODES: { mode: AudienceSelection['mode']; label: string }[] = [
  { mode: 'all', label: 'All contacts' },
  { mode: 'tags', label: 'By tag' },
  { mode: 'manual', label: 'Choose contacts' },
];

interface AudiencePickerProps {
  channelId: string;
  availableTags: string[];
  value: AudienceSelection;
  onChange: (value: AudienceSelection) => void;
  count: AudienceSummaryState;
}

export const AudiencePicker: React.FC<AudiencePickerProps> = ({ channelId, availableTags, value, onChange, count }) => {
  const toggleTag = (tag: string) =>
    onChange({
      ...value,
      tags: value.tags.includes(tag) ? value.tags.filter((other) => other !== tag) : [...value.tags, tag],
    });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Who receives this campaign">
        {MODES.map(({ mode, label }) => (
          <button
            key={mode}
            type="button"
            aria-pressed={value.mode === mode}
            onClick={() => onChange({ ...value, mode })}
            className={cn(
              'px-4 py-2 text-xs font-bold rounded-xl transition-all',
              value.mode === mode ? 'bg-primary-600 text-white shadow-xs' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {value.mode === 'tags' && (
        <div className="space-y-3 p-4 rounded-2xl bg-gray-50 border border-gray-200">
          <p className="text-xs text-gray-600">Contacts with at least one of the selected tags receive the campaign.</p>
          {availableTags.length === 0 ? (
            <p className="text-xs text-gray-500">
              No contact has a tag yet.{' '}
              <Link to="/contacts" target="_blank" className="text-primary-600 hover:underline font-semibold">
                Add tags in Contacts
              </Link>
            </p>
          ) : (
            <div className="flex items-center gap-2 flex-wrap max-h-48 overflow-y-auto">
              {availableTags.map((tag) => {
                const isSelected = value.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      'px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1.5',
                      isSelected
                        ? 'bg-primary-600 text-white border-primary-600 shadow-xs'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-primary-300'
                    )}
                  >
                    #{tag}
                    {isSelected && <CheckCircle2 className="w-3 h-3" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {value.mode === 'manual' && (
        <ContactPicker
          key={channelId}
          channelId={channelId}
          selectedIds={value.contactIds}
          onChange={(contactIds) => onChange({ ...value, contactIds })}
        />
      )}

      <div aria-live="polite" className="p-3 rounded-xl border border-gray-200 flex items-center gap-2 text-xs text-gray-700">
        <Users className="w-4 h-4 text-primary-600 shrink-0" />
        {count.isLoading ? (
          <>
            <Spinner size="sm" /> Counting contacts...
          </>
        ) : count.error ? (
          <>
            <span className="text-rose-700">{count.error}</span>
            <Button type="button" variant="outline" size="sm" onClick={count.retry}>
              Try again
            </Button>
          </>
        ) : count.summary ? (
          <span>
            <b>{count.summary.total.toLocaleString()} contacts</b>: {count.summary.optedIn.toLocaleString()} opted in,{' '}
            {count.summary.unknown.toLocaleString()} with no recorded consent (they will be messaged),{' '}
            {count.summary.optedOut.toLocaleString()} opted out (they will be skipped)
          </span>
        ) : (
          <span>{value.mode === 'tags' ? 'Select at least one tag.' : 'Select at least one contact.'}</span>
        )}
      </div>
    </div>
  );
};
