import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, History, RefreshCw } from 'lucide-react';
import { channelsApi } from '../../api';
import type { WhatsAppHealthEvent } from '../../types';
import { formatRelativeTime, cn } from '../../lib/utils';
import { humanizeEnum } from '../../lib/whatsapp-health';

const FIELD_LABELS: Record<string, string> = {
  quality_rating: 'Number quality',
  phone_status: 'Number status',
  name_status: 'Display name status',
  code_verification_status: 'Verification',
  messaging_limit_tier: 'Messaging limit',
  throughput_level: 'Throughput',
  status: 'Status',
  quality_score: 'Quality score',
  category: 'Category',
  quality_event: 'Quality event',
  name_decision: 'Display name review',
  account_update: 'Account update',
  account_alert: 'Account alert',
};

const PAGE_SIZE = 20;

function describeEvent(event: WhatsAppHealthEvent): string {
  const field = FIELD_LABELS[event.field] ?? humanizeEnum(event.field);
  const subject =
    event.subject_type === 'template' && event.subject_name ? `Template "${event.subject_name}": ` : '';
  const change = event.old_value
    ? `${humanizeEnum(event.old_value)} → ${humanizeEnum(event.new_value)}`
    : humanizeEnum(event.new_value);
  return `${subject}${field}: ${change}`;
}

interface ChannelHealthHistoryProps {
  channelId: string;
  /** Change this value to reload the list (for example after a manual sync). */
  refreshKey?: number;
}

/** Recent quality, status and template changes of one WhatsApp number, newest first. */
export const ChannelHealthHistory: React.FC<ChannelHealthHistoryProps> = ({ channelId, refreshKey = 0 }) => {
  const [events, setEvents] = useState<WhatsAppHealthEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await channelsApi.getHealthEvents(channelId, { limit: PAGE_SIZE });
      setEvents(response.events);
    } catch {
      setError('Could not load the health history.');
    } finally {
      setIsLoading(false);
    }
  }, [channelId]);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h5 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
          <History className="w-3.5 h-3.5 text-gray-500" aria-hidden="true" />
          Health history
        </h5>
        <button
          type="button"
          onClick={() => void load()}
          disabled={isLoading}
          className="p-1 text-gray-400 hover:text-gray-700 rounded disabled:opacity-50"
          title="Reload history"
          aria-label="Reload health history"
        >
          <RefreshCw className={cn('w-3.5 h-3.5', isLoading && 'animate-spin')} />
        </button>
      </div>

      {error ? (
        <p role="alert" className="text-xs text-rose-600">
          {error}
        </p>
      ) : isLoading && events.length === 0 ? (
        <p className="text-xs text-gray-400">Loading…</p>
      ) : events.length === 0 ? (
        <p className="text-xs text-gray-500">
          No changes recorded yet. Quality, status and template changes from Meta will appear here.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100 rounded-xl border border-gray-100 bg-white">
          {events.map((event) => (
            <li key={event.id} className="flex items-start justify-between gap-3 px-3 py-2 text-xs">
              <span className={cn('flex items-start gap-1.5', event.worsened ? 'text-rose-700' : 'text-gray-700')}>
                {event.worsened && <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-label="Got worse" />}
                <span>
                  {describeEvent(event)}
                  {event.reason ? <span className="text-gray-500"> ({event.reason})</span> : null}
                </span>
              </span>
              <span className="shrink-0 text-gray-400" title={new Date(event.created_at).toLocaleString()}>
                {formatRelativeTime(event.created_at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
