import React, { useState } from 'react';
import { ChevronDown, Copy, SlidersHorizontal, Trash2 } from 'lucide-react';
import { humanizeEnum, isTemplateSendable, templateCategoryChanged } from '../../lib/whatsapp-health';
import { cn } from '../../lib/utils';
import type { WhatsAppTemplate } from '../../types';
import { cardsFromTemplateComponent, isCarouselComponent } from '../../utils/carousel-template';
import { needsValues } from '../../utils/template-setup';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { CarouselCardStrip } from '../common/CarouselCardStrip';
import { QualityBadge } from '../common/QualityBadge';

interface TemplateListItemProps {
  template: WhatsAppTemplate;
  canManage: boolean;
  isBusy: boolean;
  onSetUpValues: () => void;
  onCopyToDraft: () => void;
  onDelete: () => void;
}

const statusVariant = (status: string | undefined) =>
  status === 'APPROVED' ? 'success' : status === 'PENDING' || status === 'IN_APPEAL' ? 'warning' : 'danger';

/** One template of the WhatsApp account; opens to show its content. */
export const TemplateListItem: React.FC<TemplateListItemProps> = ({
  template,
  canManage,
  isBusy,
  onSetUpValues,
  onCopyToDraft,
  onDelete,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const part = (type: string) => template.components?.find((component) => component.type === type);
  const header = part('HEADER');
  const buttons = part('BUTTONS')?.buttons ?? [];
  const carousel = template.components?.find(isCarouselComponent);
  const cards = carousel ? cardsFromTemplateComponent(carousel) : [];
  const canHaveValues = isTemplateSendable(template) && needsValues(template);

  return (
    <li className="p-4 rounded-2xl border border-gray-200 bg-white space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center flex-wrap gap-2 text-left min-w-0"
        >
          <ChevronDown className={cn('w-4 h-4 text-gray-400 transition-transform', isOpen && 'rotate-180')} />
          <span className="text-xs font-mono font-bold text-gray-900 break-all">{template.name}</span>
          <Badge size="sm">{template.language}</Badge>
          <Badge size="sm" variant="primary">{humanizeEnum(template.category)}</Badge>
          {header?.format && header.format !== 'TEXT' && <Badge size="sm">{humanizeEnum(header.format)} header</Badge>}
          {carousel && <Badge size="sm" variant="purple">Carousel, {cards.length} cards</Badge>}
          {template.quality_score && <QualityBadge rating={template.quality_score} label="Quality" />}
        </button>
        <div className="flex items-center gap-2">
          {canHaveValues && (template.setup || canManage) && (
            <Button variant="outline" size="sm" onClick={onSetUpValues} icon={<SlidersHorizontal className="w-3.5 h-3.5" />}>
              {template.setup ? 'Values' : 'Set up values'}
            </Button>
          )}
          {canManage && !isTemplateSendable(template) && template.status !== 'PENDING' && template.category !== 'AUTHENTICATION' && (
            <Button variant="outline" size="sm" onClick={onCopyToDraft} disabled={isBusy} icon={<Copy className="w-3.5 h-3.5" />}>
              Copy to new draft
            </Button>
          )}
          <Badge size="sm" variant={statusVariant(template.status)}>{humanizeEnum(template.status)}</Badge>
          {canManage && (
            <button
              type="button"
              aria-label={`Delete template ${template.name}`}
              title="Delete template"
              onClick={onDelete}
              disabled={isBusy}
              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {template.status === 'REJECTED' && template.rejected_reason && (
        <p role="note" className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
          Rejected by Meta: {humanizeEnum(template.rejected_reason)}
        </p>
      )}
      {templateCategoryChanged(template) && (
        <p role="note" className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
          Meta moved this template from {humanizeEnum(template.previous_category)} to {humanizeEnum(template.category)}.
          Marketing messages cost more and have stricter limits.
        </p>
      )}
      {template.setupMissing && (
        <p role="note" className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
          The template changed on WhatsApp and now {template.setupMissing}. Open “Values” to complete it.
        </p>
      )}

      {isOpen && (
        <div className="space-y-2.5">
          <div className="rounded-xl bg-gray-50 p-3 border border-gray-100 space-y-2 text-xs">
            {header?.text && <p className="font-bold text-gray-900">{header.text}</p>}
            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{part('BODY')?.text}</p>
            {part('FOOTER')?.text && <p className="text-[11px] text-gray-500">{part('FOOTER')?.text}</p>}
          </div>
          {cards.length > 0 && <CarouselCardStrip cards={cards} />}
          {buttons.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {buttons.map((button, index) => (
                <Badge key={index} size="sm" variant="success">
                  {humanizeEnum(button.type)}: {button.text || button.url || 'Button'}
                </Badge>
              ))}
            </div>
          )}
        </div>
      )}
    </li>
  );
};
