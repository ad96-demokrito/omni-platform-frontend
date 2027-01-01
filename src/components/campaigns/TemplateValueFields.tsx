import React from 'react';
import { getCarouselComponent } from '../../utils/carousel-template';
import { getFillableHeader, templateKey, type TemplateDraft } from '../../utils/template-message';
import { CarouselSendEditor } from '../common/CarouselSendEditor';
import { TemplateButtonValueFields } from '../common/TemplateButtonValueFields';
import { TemplateMediaUploader } from '../common/TemplateMediaUploader';
import { TemplateValueInput } from './TemplateValueInput';

interface TemplateValueFieldsProps {
  /** Unique on the page; prefixes the ids of the fields. */
  id: string;
  draft: TemplateDraft;
  onChange: (draft: TemplateDraft) => void;
  attributeKeys: string[];
  /** Defaults by contact field, used when a contact has no value. Leave out where they do not apply. */
  fieldDefaults?: Record<string, string>;
  disabled?: boolean;
}

/** The header, variables, buttons and cards of a template to fill in. */
export const TemplateValueFields: React.FC<TemplateValueFieldsProps> = ({
  id,
  draft,
  onChange,
  attributeKeys,
  fieldDefaults,
  disabled,
}) => {
  const headerType = getFillableHeader(draft.template);
  const variables = Object.keys(draft.params);

  return (
    <div className="space-y-4">
      {headerType === 'TEXT' && (
        <TemplateValueInput
          id={`${id}-header`}
          label="Header value"
          value={draft.media.headerValue ?? ''}
          onChange={(headerValue) => onChange({ ...draft, media: { headerValue } })}
          attributeKeys={attributeKeys}
          fieldDefaults={fieldDefaults}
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
              fieldDefaults={fieldDefaults}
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
        fieldDefaults={fieldDefaults}
        disabled={disabled}
      />

      {getCarouselComponent(draft.template) && (
        <CarouselSendEditor
          template={draft.template}
          value={draft.carouselCards}
          onChange={(carouselCards) => onChange({ ...draft, carouselCards })}
          allowVariables
          attributeKeys={fieldDefaults && attributeKeys}
          fieldDefaults={fieldDefaults}
          disabled={disabled}
        />
      )}
    </div>
  );
};
