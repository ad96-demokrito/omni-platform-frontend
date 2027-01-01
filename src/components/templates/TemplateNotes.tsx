import React from 'react';
import { humanizeEnum, templateCategoryChanged } from '../../lib/whatsapp-health';
import { cn } from '../../lib/utils';
import type { WhatsAppTemplate } from '../../types';

/** What needs attention: refused by Meta, moved to another category, or values that are incomplete. */
export const TemplateNotes: React.FC<{ template: WhatsAppTemplate; className?: string }> = ({ template, className }) => {
  const { status, rejected_reason: reason, setupMissing } = template;
  const warnings = [
    templateCategoryChanged(template) &&
      `Meta moved this template from ${humanizeEnum(template.previous_category)} to ${humanizeEnum(template.category)}. ` +
        'Marketing messages cost more and have stricter limits.',
    setupMissing && `The template changed on WhatsApp and now ${setupMissing}. Open “Values” to complete it.`,
  ].filter(Boolean);
  const isRejected = status === 'REJECTED' && reason;
  if (!isRejected && warnings.length === 0) return null;

  return (
    <div className={cn('space-y-2 text-xs', className)}>
      {isRejected && (
        <p role="note" className="text-rose-700 bg-rose-50 rounded-lg px-3 py-2">
          Rejected by Meta: {humanizeEnum(reason)}
        </p>
      )}
      {warnings.map((warning) => (
        <p key={String(warning)} role="note" className="text-amber-800 bg-amber-50 rounded-lg px-3 py-2">
          {warning}
        </p>
      ))}
    </div>
  );
};
