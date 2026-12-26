import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { flowsApi } from '../../api';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Spinner } from '../common/Tabs';
import { FlowChangeSummary } from './FlowChangeSummary';
import { diffFlowDefinitions } from '../../utils/flow-diff';
import { formatDateTime } from '../../lib/utils';
import type { Flow, FlowDefinition, FlowVersion, FlowVersionSummary } from '../../types';

const PAGE_SIZE = 20;

interface FlowHistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  flowId: string;
  /** Number of the live version (null when the flow was never published). */
  liveVersion: number | null;
  liveDefinition: FlowDefinition | null;
  /** True when restoring would replace edits that are not live yet. */
  hasUnpublishedChanges: boolean;
  onRestored: (flow: Flow) => void;
}

const errorText = (err: unknown, fallback: string): string => (err instanceof Error ? err.message : fallback);

/** Published versions of a flow, what each one changes compared with live, and restore-as-draft. */
export const FlowHistoryPanel: React.FC<FlowHistoryPanelProps> = ({
  isOpen,
  onClose,
  flowId,
  liveVersion,
  liveDefinition,
  hasUnpublishedChanges,
  onRestored,
}) => {
  const [versions, setVersions] = useState<FlowVersionSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [listError, setListError] = useState('');

  const [selected, setSelected] = useState<FlowVersion | null>(null);
  const [isLoadingVersion, setIsLoadingVersion] = useState(false);
  const [versionError, setVersionError] = useState('');

  const [confirmRestore, setConfirmRestore] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreError, setRestoreError] = useState('');

  const loadPage = useCallback(
    async (offset: number) => {
      setIsLoading(true);
      setListError('');
      try {
        const page = await flowsApi.versions(flowId, { limit: PAGE_SIZE, offset });
        setVersions((prev) => (offset === 0 ? page.versions : [...prev, ...page.versions]));
        setTotal(page.total);
      } catch (err) {
        setListError(errorText(err, 'Failed to load version history'));
      } finally {
        setIsLoading(false);
      }
    },
    [flowId]
  );

  useEffect(() => {
    if (!isOpen) return;
    setSelected(null);
    setConfirmRestore(false);
    setRestoreError('');
    void loadPage(0);
  }, [isOpen, loadPage]);

  const selectVersion = async (version: number) => {
    setIsLoadingVersion(true);
    setVersionError('');
    setConfirmRestore(false);
    setRestoreError('');
    try {
      setSelected(await flowsApi.getVersion(flowId, version));
    } catch (err) {
      setSelected(null);
      setVersionError(errorText(err, 'Failed to load this version'));
    } finally {
      setIsLoadingVersion(false);
    }
  };

  const diffAgainstLive = useMemo(
    () => (selected && liveDefinition ? diffFlowDefinitions(liveDefinition, selected.definition) : null),
    [selected, liveDefinition]
  );

  const handleRestore = async () => {
    if (!selected) return;
    setIsRestoring(true);
    setRestoreError('');
    try {
      const flow = await flowsApi.restoreVersion(flowId, selected.version);
      onRestored(flow);
    } catch (err) {
      setRestoreError(errorText(err, 'Failed to restore this version'));
    } finally {
      setIsRestoring(false);
    }
  };

  const isLiveSelected = selected !== null && selected.version === liveVersion;

  return (
    <Modal
      isOpen={isOpen}
      onClose={isRestoring ? () => undefined : onClose}
      title="Version history"
      description="Every publish is saved. Restoring a version loads it as a draft; nothing goes live until you publish."
      maxWidth="5xl"
    >
      <div className="grid md:grid-cols-[260px_1fr] gap-0 min-h-[320px] overflow-hidden">
        <div className="border-b md:border-b-0 md:border-r border-gray-100 overflow-y-auto max-h-[60vh] p-3 space-y-2">
          {isLoading && versions.length === 0 && (
            <div className="flex justify-center py-8">
              <Spinner size="md" />
            </div>
          )}
          {listError && (
            <div className="text-sm text-red-700 bg-red-50 rounded-xl p-3">
              {listError}
              <Button variant="outline" size="sm" className="mt-2" onClick={() => void loadPage(0)}>
                Try again
              </Button>
            </div>
          )}
          {!isLoading && !listError && versions.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-8">
              No published versions yet. Publish the flow to start its history.
            </p>
          )}

          {versions.map((item) => (
            <button
              key={item.version}
              type="button"
              onClick={() => void selectVersion(item.version)}
              className={`w-full text-left rounded-xl border p-3 transition-colors ${
                selected?.version === item.version
                  ? 'border-primary-500 bg-primary-50/60'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-900">v{item.version}</span>
                {item.version === liveVersion && (
                  <Badge variant="success" size="sm">
                    Live
                  </Badge>
                )}
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">{formatDateTime(item.created_at)}</p>
              {item.published_by_email && (
                <p className="text-[11px] text-gray-500 truncate">{item.published_by_email}</p>
              )}
              {item.note && <p className="text-xs text-gray-700 mt-1 break-words">{item.note}</p>}
            </button>
          ))}

          {versions.length < total && (
            <Button variant="outline" size="sm" onClick={() => void loadPage(versions.length)} isLoading={isLoading}>
              Load more
            </Button>
          )}
        </div>

        <div className="p-5 overflow-y-auto max-h-[60vh] space-y-4">
          {isLoadingVersion && (
            <div className="flex justify-center py-8">
              <Spinner size="md" />
            </div>
          )}
          {versionError && <div className="text-sm text-red-700 bg-red-50 rounded-xl p-3">{versionError}</div>}
          {!selected && !isLoadingVersion && !versionError && (
            <p className="text-sm text-gray-500 text-center py-8">Select a version to see how it differs from live.</p>
          )}

          {selected && !isLoadingVersion && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-gray-900">
                  Version v{selected.version} compared with the live version
                </h4>
                {!isLiveSelected && !confirmRestore && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmRestore(true)}
                    icon={<RotateCcw className="w-3.5 h-3.5" />}
                  >
                    Restore as draft
                  </Button>
                )}
              </div>

              {confirmRestore && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 space-y-2">
                  <p>
                    Load v{selected.version} into the editor as a draft?
                    {hasUnpublishedChanges && ' This replaces the unpublished changes you have now.'} The live flow
                    is not affected until you publish.
                  </p>
                  {restoreError && <p className="text-red-700">{restoreError}</p>}
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => void handleRestore()} isLoading={isRestoring}>
                      Restore as draft
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setConfirmRestore(false)} disabled={isRestoring}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {isLiveSelected ? (
                <p className="text-sm text-gray-500">This is the live version.</p>
              ) : diffAgainstLive ? (
                <FlowChangeSummary
                  diff={diffAgainstLive}
                  emptyText="This version is identical to the live version."
                />
              ) : (
                <p className="text-sm text-gray-500">There is no live version to compare with.</p>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};
