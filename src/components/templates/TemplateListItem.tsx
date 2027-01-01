import React, { useMemo, useState } from 'react';
import { Copy, SlidersHorizontal, Trash2 } from 'lucide-react';
import { humanizeEnum, isTemplateSendable, qualityNeedsAttention } from '../../lib/whatsapp-health';
import type { WhatsAppTemplate } from '../../types';
import { previewOfComponents } from '../../utils/template-form';
import { languageLabel } from '../../utils/template-rules';
import { needsValues } from '../../utils/template-setup';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { QualityBadge } from '../common/QualityBadge';
import { CARD_COVER_CLASS, CARD_TITLE_CLASS, TemplateCard } from './TemplateCard';
import { TemplateDetailsModal } from './TemplateDetailsModal';
import { TemplateNotes } from './TemplateNotes';

interface TemplateListItemProps {
  template: WhatsAppTemplate;
  channelName: string;
  canManage: boolean;
  isBusy: boolean;
  onSetUpValues: () => void;
  onCopyToDraft: () => void;
  onDelete: () => void;
}

const statusVariant = (status: string | undefined) =>
  status === 'APPROVED' ? 'success' : status === 'PENDING' || status === 'IN_APPEAL' ? 'warning' : 'danger';

/** One template of the WhatsApp account; opens to show everything about it. */
export const TemplateListItem: React.FC<TemplateListItemProps> = ({
  template,
  channelName,
  canManage,
  isBusy,
  onSetUpValues,
  onCopyToDraft,
  onDelete,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const message = useMemo(() => previewOfComponents(template.components), [template.components]);
  const isSendable = isTemplateSendable(template);
  const canSeeValues = isSendable && needsValues(template) && (template.setup || canManage);
  const canCopy = canManage && template.category !== 'AUTHENTICATION';
  const badge = (
    <Badge size="sm" variant={statusVariant(template.status)} className="shrink-0">
      {humanizeEnum(template.status)}
    </Badge>
  );

  const actions = (canSeeValues || canManage) && (
    <>
      {canSeeValues && (
        <Button variant="outline" size="sm" onClick={onSetUpValues} icon={<SlidersHorizontal className="w-3.5 h-3.5" />}>
          {template.setup ? 'Values' : 'Set up values'}
        </Button>
      )}
      {canCopy && (
        <Button
          variant="outline"
          size="sm"
          onClick={onCopyToDraft}
          disabled={isBusy}
          aria-label="Copy to new draft"
          icon={<Copy className="w-3.5 h-3.5" />}
        >
          {isSendable ? 'Copy' : 'Copy to new draft'}
        </Button>
      )}
      {canManage && (
        <button
          type="button"
          aria-label={`Delete template ${template.name}`}
          title="Delete template"
          onClick={onDelete}
          disabled={isBusy}
          className="ml-auto p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-50"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </>
  );

  return (
    <>
      <TemplateCard
        title={
          <button type="button" onClick={() => setIsOpen(true)} className={CARD_TITLE_CLASS}>
            {template.name}
          </button>
        }
        badge={badge}
        details={
          <>
            {humanizeEnum(template.category)} · {languageLabel(template.language)}
            {qualityNeedsAttention(template.quality_score) && (
              <QualityBadge rating={template.quality_score} label="Quality" className="ml-2" />
            )}
          </>
        }
        message={message}
        cover={
          <button
            type="button"
            aria-label={`Show all details of ${template.name}`}
            onClick={() => setIsOpen(true)}
            className={CARD_COVER_CLASS}
          />
        }
        notes={<TemplateNotes template={template} className="p-3" />}
        actions={actions}
      />
      {isOpen && (
        <TemplateDetailsModal
          template={template}
          message={message}
          channelName={channelName}
          badge={badge}
          actions={actions}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
};
