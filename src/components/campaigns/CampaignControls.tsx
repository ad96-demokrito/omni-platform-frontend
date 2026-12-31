import React, { useState } from 'react';
import { Pause, Play, RotateCcw, XCircle } from 'lucide-react';
import { campaignsApi } from '../../api';
import type { Campaign } from '../../types';
import { useToast } from '../../context/ToastContext';
import { useDialog } from '../../context/DialogContext';
import { Button } from '../common/Button';

type Action = 'pause' | 'resume' | 'cancel' | 'retry';

const FINISHED_STATUSES: Campaign['status'][] = ['completed', 'partially_failed', 'failed'];

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** Runs the action and returns the message to show. */
const RUN: Record<Action, (id: string) => Promise<string>> = {
  pause: async (id) => {
    await campaignsApi.pause(id);
    return 'Campaign paused. A message already being sent may still arrive.';
  },
  resume: async (id) => {
    await campaignsApi.resume(id);
    return 'Campaign resumed';
  },
  cancel: async (id) => {
    const { notSent } = await campaignsApi.cancel(id);
    return `Campaign cancelled. ${plural(notSent, 'contact was', 'contacts were')} not messaged.`;
  },
  retry: async (id) => {
    const { retried, skipped } = await campaignsApi.retryFailed(id);
    const left = skipped > 0 ? ` ${plural(skipped, 'contact was', 'contacts were')} left out.` : '';
    return `Sending again to ${plural(retried, 'contact', 'contacts')}.${left}`;
  },
};

interface CampaignControlsProps {
  campaign: Campaign;
  failedCount: number;
  /** Called after every action, failed ones too: the status may have changed in the meantime. */
  onChanged: () => Promise<void>;
}

/** Pause, resume, cancel and "Retry failed" buttons, as far as the campaign's status allows. Owner/admin only. */
export const CampaignControls: React.FC<CampaignControlsProps> = ({ campaign, failedCount, onChanged }) => {
  const [running, setRunning] = useState<Action | null>(null);
  const { showToast } = useToast();
  const { confirm } = useDialog();

  const run = async (action: Action) => {
    setRunning(action);
    try {
      showToast(await RUN[action](campaign.id), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'The campaign could not be changed', 'error');
    } finally {
      await onChanged();
      setRunning(null);
    }
  };

  const handleCancel = async () => {
    const ok = await confirm({
      title: 'Cancel Campaign',
      message:
        'Stop this campaign for good? Contacts still waiting will not be messaged, and it cannot be started again. Messages already sent are not affected.',
      confirmText: 'Cancel Campaign',
      cancelText: 'Keep Campaign',
      variant: 'danger',
    });
    if (ok) await run('cancel');
  };

  const handleRetry = async () => {
    const ok = await confirm({
      title: 'Retry Failed Contacts',
      message:
        'Send again to the contacts who did not get the message? Contacts who opted out, and contacts who may already have received it, are left out.',
      confirmText: 'Retry Failed',
      variant: 'primary',
    });
    if (ok) await run('retry');
  };

  const isSending = campaign.status === 'sending';
  const isPaused = campaign.status === 'paused';
  const canRetry = FINISHED_STATUSES.includes(campaign.status) && failedCount > 0;

  return (
    <>
      {isSending && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => run('pause')}
          isLoading={running === 'pause'}
          disabled={running !== null}
          icon={<Pause className="w-3.5 h-3.5" />}
        >
          Pause
        </Button>
      )}
      {isPaused && (
        <Button
          variant="primary"
          size="sm"
          onClick={() => run('resume')}
          isLoading={running === 'resume'}
          disabled={running !== null}
          icon={<Play className="w-3.5 h-3.5" />}
        >
          Resume
        </Button>
      )}
      {(isSending || isPaused) && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleCancel}
          isLoading={running === 'cancel'}
          disabled={running !== null}
          icon={<XCircle className="w-3.5 h-3.5" />}
        >
          Cancel Campaign
        </Button>
      )}
      {canRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleRetry}
          isLoading={running === 'retry'}
          disabled={running !== null}
          icon={<RotateCcw className="w-3.5 h-3.5" />}
        >
          Retry Failed
        </Button>
      )}
    </>
  );
};
