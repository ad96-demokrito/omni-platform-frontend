import React, { useEffect, useMemo, useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { FlowChangeSummary } from './FlowChangeSummary';
import { diffFlowDefinitions } from '../../utils/flow-diff';
import type { FlowDefinition } from '../../types';

const NOTE_MAX_LENGTH = 500;

interface FlowPublishDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** The live graph, or null when the flow has never been published. */
  live: FlowDefinition | null;
  draft: FlowDefinition;
  liveVersion: number | null;
  isPublishing: boolean;
  onConfirm: (note: string) => void;
}

/** Shows what will change for customers before a draft goes live, with an optional note for the history. */
export const FlowPublishDialog: React.FC<FlowPublishDialogProps> = ({
  isOpen,
  onClose,
  live,
  draft,
  liveVersion,
  isPublishing,
  onConfirm,
}) => {
  const [note, setNote] = useState('');
  const diff = useMemo(() => diffFlowDefinitions(live, draft), [live, draft]);

  useEffect(() => {
    if (isOpen) setNote('');
  }, [isOpen]);

  const firstPublish = live === null;
  const canPublish = firstPublish || diff.hasChanges;

  return (
    <Modal
      isOpen={isOpen}
      onClose={isPublishing ? () => undefined : onClose}
      title={firstPublish ? 'Publish this flow' : `Publish changes to live v${liveVersion ?? ''}`}
      description={
        firstPublish
          ? 'Review the steps below. Once published, the flow can be used on channels and campaigns.'
          : 'Customers keep getting the live version until you confirm. Review what will change.'
      }
      maxWidth="2xl"
    >
      <div className="p-6 space-y-4 overflow-y-auto">
        <FlowChangeSummary diff={diff} emptyText="No changes since the live version, so there is nothing to publish." />

        <div>
          <label htmlFor="flow-publish-note" className="block text-sm font-medium text-gray-700 mb-1">
            Note for the history (optional)
          </label>
          <textarea
            id="flow-publish-note"
            value={note}
            maxLength={NOTE_MAX_LENGTH}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="For example: new greeting and updated opening hours"
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
          />
          <p className="text-[11px] text-gray-400 mt-1 text-right">
            {note.length}/{NOTE_MAX_LENGTH}
          </p>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
          <Button variant="outline" onClick={onClose} disabled={isPublishing}>
            Cancel
          </Button>
          <Button onClick={() => onConfirm(note.trim())} isLoading={isPublishing} disabled={!canPublish}>
            Publish
          </Button>
        </div>
      </div>
    </Modal>
  );
};
