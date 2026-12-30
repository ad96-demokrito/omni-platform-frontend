import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Badge } from '../common/Badge';
import type { FlowDiff, NodeChangeKind } from '../../utils/flow-diff';

const KIND_LABEL: Record<NodeChangeKind, string> = {
  added: 'New',
  edited: 'Edited',
  removed: 'Removed',
  moved: 'Moved',
};

const KIND_VARIANT: Record<NodeChangeKind, 'success' | 'warning' | 'danger' | 'outline'> = {
  added: 'success',
  edited: 'warning',
  removed: 'danger',
  moved: 'outline',
};

interface FlowChangeSummaryProps {
  diff: FlowDiff;
  /** Shown when nothing differs. */
  emptyText: string;
}

/** Lists exactly what changed between two versions of a flow, step by step. Text only (never HTML). */
export const FlowChangeSummary: React.FC<FlowChangeSummaryProps> = ({ diff, emptyText }) => {
  if (!diff.hasChanges) {
    return <p className="text-sm text-gray-500 py-4 text-center">{emptyText}</p>;
  }

  const { counts } = diff;
  const summary = [
    counts.added ? `${counts.added} new` : '',
    counts.edited ? `${counts.edited} edited` : '',
    counts.removed ? `${counts.removed} removed` : '',
    counts.moved ? `${counts.moved} moved` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium text-gray-600">{summary}</p>
      {diff.layoutOnly && (
        <p className="text-xs text-gray-500">Only the position of steps on the canvas changed.</p>
      )}

      <ul className="space-y-2">
        {diff.entryChange && (
          <li className="rounded-xl border border-gray-200 p-3 text-sm">
            <div className="flex items-center gap-2">
              <Badge variant="warning" size="sm">
                Edited
              </Badge>
              <span className="font-medium text-gray-900">Starting step</span>
            </div>
            <p className="mt-1.5 text-xs text-gray-600 break-words">
              {diff.entryChange.before} <ArrowRight className="inline w-3 h-3" /> {diff.entryChange.after}
            </p>
          </li>
        )}

        {diff.changes.map((change) => (
          <li key={`${change.kind}-${change.nodeId}`} className="rounded-xl border border-gray-200 p-3 text-sm">
            <div className="flex items-center gap-2 min-w-0">
              <Badge variant={KIND_VARIANT[change.kind]} size="sm">
                {KIND_LABEL[change.kind]}
              </Badge>
              <span className="font-medium text-gray-900 truncate">{change.title}</span>
            </div>
            {change.fields.length > 0 && (
              <dl className="mt-2 space-y-1.5">
                {change.fields.map((field) => (
                  <div key={field.label} className="text-xs">
                    <dt className="font-medium text-gray-700">{field.label}</dt>
                    <dd className="mt-0.5 grid gap-1 sm:grid-cols-2">
                      <span className="rounded-lg bg-red-50 text-red-800 px-2 py-1 break-words">
                        <span className="sr-only">Before: </span>
                        {field.before}
                      </span>
                      <span className="rounded-lg bg-emerald-50 text-emerald-800 px-2 py-1 break-words">
                        <span className="sr-only">After: </span>
                        {field.after}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};
