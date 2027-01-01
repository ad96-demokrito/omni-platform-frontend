import React, { useMemo } from 'react';
import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatRelativeTime } from '../../lib/utils';
import { humanizeEnum } from '../../lib/whatsapp-health';
import type { TemplateDraftSummary } from '../../types';
import { previewOfComponents } from '../../utils/template-form';
import { languageLabel } from '../../utils/template-rules';
import { CARD_COVER_CLASS, CARD_TITLE_CLASS, TemplateCard } from './TemplateCard';

interface DraftListItemProps {
  draft: TemplateDraftSummary;
  canManage: boolean;
  isBusy: boolean;
  onDelete: () => void;
}

/** A template that was not sent to Meta yet; opens the editor. */
export const DraftListItem: React.FC<DraftListItemProps> = ({ draft, canManage, isBusy, onDelete }) => {
  const message = useMemo(() => previewOfComponents(draft.components), [draft.components]);
  const name = draft.name || 'Untitled draft';
  const url = `/templates/drafts/${draft.id}`;
  return (
    <TemplateCard
      title={
        <Link to={url} className={CARD_TITLE_CLASS}>
          {name}
        </Link>
      }
      details={`${humanizeEnum(draft.category)} · ${languageLabel(draft.language)}`}
      message={message}
      cover={<Link to={url} aria-label={`Open draft ${name}`} className={CARD_COVER_CLASS} />}
      notes={
        draft.lastError && (
          <p role="note" className="m-3 text-xs text-rose-700 bg-rose-50 rounded-lg px-3 py-2">
            {draft.lastError}
          </p>
        )
      }
      actions={
        <>
          <span className="text-xs text-gray-500">Changed {formatRelativeTime(draft.updatedAt)}</span>
          {canManage && (
            <button
              type="button"
              aria-label={`Delete draft ${name}`}
              title="Delete draft"
              onClick={onDelete}
              disabled={isBusy}
              className="ml-auto p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </>
      }
    />
  );
};
