import React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { WhatsAppTemplate } from '../../types';
import { getCarouselComponent } from '../../utils/carousel-template';
import { createTemplateDraft, getFillableHeader, templateKey, type TemplateDraft } from '../../utils/template-message';
import { CarouselSendEditor } from '../common/CarouselSendEditor';
import { TemplateButtonValueFields } from '../common/TemplateButtonValueFields';
import { TemplateMediaUploader } from '../common/TemplateMediaUploader';
import { Spinner } from '../common/Tabs';
import { TemplatePreview } from './TemplatePreview';
import { TemplateValueInput } from './TemplateValueInput';

interface TemplateMessageEditorProps {
  /** Unique on the page; prefixes the ids of the fields. */
  id: string;
  /** Approved templates of the channel. */
  templates: WhatsAppTemplate[];
  isLoading: boolean;
  draft: TemplateDraft | null;
  onChange: (draft: TemplateDraft) => void;
  attributeKeys: string[];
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

  const headerType = draft && getFillableHeader(draft.template);
  const variables = draft ? Object.keys(draft.params) : [];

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
            if (template) onChange(createTemplateDraft(template));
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
          <div className="space-y-4">
            {headerType === 'TEXT' && (
              <TemplateValueInput
                id={`${id}-header`}
                label="Header value"
                value={draft.media.headerValue ?? ''}
                onChange={(headerValue) => onChange({ ...draft, media: { headerValue } })}
                attributeKeys={attributeKeys}
                disabled={disabled}
              />
            )}
            {headerType && headerType !== 'TEXT' && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <TemplateMediaUploader
                  key={templateKey(draft.template)}
                  headerType={headerType}
                  value={draft.media}
                  onChange={(media) => onChange({ ...draft, media })}
                  allowVariables
                  disabled={disabled}
                  label={`Header ${headerType.toLowerCase()}`}
                  description={`Upload a file or enter the ${headerType.toLowerCase()} URL.`}
                />
              </div>
            )}

            {variables.length > 0 && (
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Template values</h4>
                {variables.map((key) => (
                  <TemplateValueInput
                    key={key}
                    id={`${id}-value-${key}`}
                    label={`Value for {{${key}}}`}
                    value={draft.params[key]}
                    onChange={(value) => onChange({ ...draft, params: { ...draft.params, [key]: value } })}
                    attributeKeys={attributeKeys}
                    disabled={disabled}
                  />
                ))}
              </div>
            )}

            <TemplateButtonValueFields
              id={id}
              template={draft.template}
              value={draft.buttonParams}
              onChange={(buttonParams) => onChange({ ...draft, buttonParams })}
              attributeKeys={attributeKeys}
              disabled={disabled}
            />

            {getCarouselComponent(draft.template) && (
              <CarouselSendEditor
                template={draft.template}
                value={draft.carouselCards}
                onChange={(carouselCards) => onChange({ ...draft, carouselCards })}
                allowVariables
                disabled={disabled}
              />
            )}
          </div>

          <TemplatePreview draft={draft} />
        </div>
      )}
    </div>
  );
};
