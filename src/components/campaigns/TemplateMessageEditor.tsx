import React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { WhatsAppTemplate } from '../../types';
import { templateKey, type TemplateDraft } from '../../utils/template-message';
import { startTemplateDraft } from '../../utils/template-setup';
import { Spinner } from '../common/Tabs';
import { TemplatePreview } from './TemplatePreview';
import { TemplateValues } from './TemplateValues';

interface TemplateMessageEditorProps {
  /** Unique on the page; prefixes the ids of the fields. */
  id: string;
  /** Approved templates of the channel. */
  templates: WhatsAppTemplate[];
  isLoading: boolean;
  draft: TemplateDraft | null;
  onChange: (draft: TemplateDraft) => void;
  attributeKeys: string[];
  channelId: string;
  /** The values of a template were saved from here. */
  onTemplateSaved: (template: WhatsAppTemplate) => void;
  disabled?: boolean;
}

/** Chooses an approved template and fills in its header, variables and cards. */
export const TemplateMessageEditor: React.FC<TemplateMessageEditorProps> = ({
  id,
  templates,
  isLoading,
  draft,
  onChange,
  attributeKeys,
  channelId,
  onTemplateSaved,
  disabled,
}) => {
  if (isLoading) {
    return (
      <div className="p-3 bg-gray-50 border rounded-xl flex items-center gap-2 text-xs text-gray-500">
        <Spinner size="sm" />
        <span>Loading templates from Meta...</span>
      </div>
    );
  }
  if (templates.length === 0) {
    return (
      <div className="p-5 bg-amber-50 rounded-xl border border-amber-200 text-center space-y-2">
        <AlertTriangle className="w-6 h-6 text-amber-600 mx-auto" />
        <h4 className="text-xs font-bold text-amber-900">No Approved Templates Found</h4>
        <p className="text-xs text-amber-700">
          Create a template for this channel and wait until Meta approves it, then come back.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor={`${id}-template`} className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
          Approved WhatsApp template
        </label>
        <select
          id={`${id}-template`}
          value={draft ? templateKey(draft.template) : ''}
          onChange={(e) => {
            const template = templates.find((t) => templateKey(t) === e.target.value);
            if (template) onChange(startTemplateDraft(template));
          }}
          disabled={disabled}
          className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm bg-white font-medium focus:outline-none focus:border-primary-500"
        >
          <option value="" disabled>
            -- Select a template --
          </option>
          {templates.map((template) => (
            <option key={templateKey(template)} value={templateKey(template)}>
              {template.name} ({template.category || 'MARKETING'} • {template.language || 'en'})
            </option>
          ))}
        </select>
      </div>

      {draft && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <TemplateValues
            key={templateKey(draft.template)}
            id={id}
            draft={draft}
            onChange={onChange}
            attributeKeys={attributeKeys}
            note="This campaign keeps these values, also when the template's values change later."
            channelId={channelId}
            onTemplateSaved={onTemplateSaved}
            disabled={disabled}
          />

          <TemplatePreview draft={draft} />
        </div>
      )}
    </div>
  );
};
