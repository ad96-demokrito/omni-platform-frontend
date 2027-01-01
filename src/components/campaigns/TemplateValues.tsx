import React, { useState } from 'react';
import { channelsApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { WhatsAppTemplate } from '../../types';
import { getTemplateDraftError, toTemplateMessage, type TemplateDraft } from '../../utils/template-message';
import { hasUsableSetup, needsValues, startTemplateDraft } from '../../utils/template-setup';
import { Button } from '../common/Button';
import { TemplateValueFields } from './TemplateValueFields';
import { TemplateValueList } from './TemplateValueList';

interface TemplateValuesProps {
  /** Unique on the page; prefixes the ids of the fields. */
  id: string;
  draft: TemplateDraft;
  onChange: (draft: TemplateDraft) => void;
  attributeKeys: string[];
  /** What using the template's values means here, for example whether later changes are followed. */
  note: string;
  /** Number the template was loaded from; needed to save the values with the template. */
  channelId?: string;
  onTemplateSaved?: (template: WhatsAppTemplate) => void;
  /** Goes back to the template's values; by default they are taken as saved. */
  onUseTemplateValues?: () => void;
  /** Replaces the fields shown when the template's values are not used. */
  children?: React.ReactNode;
  disabled?: boolean;
}

/** The values saved with the template as a summary, or the fields to fill in. Changes here never change the template. */
export const TemplateValues: React.FC<TemplateValuesProps> = ({
  id,
  draft,
  onChange,
  attributeKeys,
  note,
  channelId,
  onTemplateSaved,
  onUseTemplateValues,
  children,
  disabled,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const { template } = draft;
  if (!needsValues(template)) return <p className="text-xs text-gray-500">This template has nothing to fill in.</p>;

  if (draft.usesSetup) {
    return (
      <section
        aria-label="Template's values"
        className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold text-emerald-950">Uses the template's values</h4>
            <p className="text-[11px] text-emerald-900">{note}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange({ ...draft, usesSetup: false })}
            disabled={disabled}
          >
            Change here
          </Button>
        </div>
        <TemplateValueList message={toTemplateMessage(draft)} />
      </section>
    );
  }

  const canManage = user?.role === 'owner' || user?.role === 'admin';
  const canSave = canManage && Boolean(channelId && onTemplateSaved) && !template.setup;
  const save = async () => {
    const missing = getTemplateDraftError(draft);
    if (missing || !channelId) return showToast(missing ?? 'Choose a channel first', 'error');
    setIsSaving(true);
    try {
      const saved = await channelsApi.saveTemplateSetup(channelId, template, toTemplateMessage(draft));
      onTemplateSaved?.(saved);
      onChange(startTemplateDraft(saved));
      showToast('Saved. You will not be asked for these values again.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save the values', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      {hasUsableSetup(template) && (
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
          <span>These values are only used here. The template keeps its own.</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onUseTemplateValues ?? (() => onChange(startTemplateDraft(template)))}
            disabled={disabled}
          >
            Use template's values
          </Button>
        </div>
      )}
      {template.setupMissing && (
        <p role="note" className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          The template changed on WhatsApp and now {template.setupMissing}. Enter it here, or update the values on the
          Templates page.
        </p>
      )}
      {children ?? (
        <TemplateValueFields
          id={id}
          draft={draft}
          onChange={onChange}
          attributeKeys={attributeKeys}
          disabled={disabled || isSaving}
        />
      )}
      {canSave && (
        <Button type="button" variant="outline" size="sm" onClick={save} isLoading={isSaving} disabled={disabled}>
          Save as this template's setup
        </Button>
      )}
    </div>
  );
};
