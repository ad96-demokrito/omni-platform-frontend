import React from 'react';
import { UserRoundSearch } from 'lucide-react';
import type { ContactFieldsState } from '../../hooks/useContactFields';
import type { WhatsAppTemplate } from '../../types';
import { getFillableHeader, type TemplateDraft } from '../../utils/template-message';
import { fieldsUsedIn, needsValues } from '../../utils/template-setup';
import { TemplateValueFields } from '../campaigns/TemplateValueFields';
import { Button } from '../common/Button';
import { ContactFieldsPanel } from './ContactFieldsPanel';
import { TemplateSection } from './TemplateSection';

interface TemplateValuesSectionProps {
  channelId: string;
  values: TemplateDraft;
  onChange: (values: TemplateDraft) => void;
  contactFields: ContactFieldsState;
  canEdit: boolean;
}

/** The files uploaded for Meta's review, as values for sending. */
function withSampleFiles(values: TemplateDraft): TemplateDraft {
  const fileOf = (components: WhatsAppTemplate['components'] | undefined) => {
    const header = components?.find((component) => component.type === 'HEADER');
    const key = header?.mediaStorageKey;
    return key ? { headerValue: header.example?.header_handle?.[0], mediaStorageKey: key, filename: header.filename } : null;
  };
  const { components } = values.template;
  const cards = components.find((component) => component.type === 'CAROUSEL')?.cards;
  const isMedia = (getFillableHeader(values.template) ?? 'TEXT') !== 'TEXT';
  return {
    ...values,
    media: (isMedia && fileOf(components)) || values.media,
    carouselCards: values.carouselCards.map((card, i) => ({ ...card, ...fileOf(cards?.[i]?.components) })),
  };
}

/** Where each value of a template comes from, used every time it is sent. */
export const TemplateValuesSection: React.FC<TemplateValuesSectionProps> = ({
  channelId,
  values,
  onChange,
  contactFields,
  canEdit,
}) => {
  const withFiles = withSampleFiles(values);
  // Compared by file: the links to one file differ.
  const filesOf = ({ media, carouselCards }: TemplateDraft) =>
    [media, ...carouselCards].map((file) => file.mediaStorageKey).join();
  const canUseFiles = canEdit && filesOf(withFiles) !== filesOf(values);
  return (
    <TemplateSection title="Values" icon={<UserRoundSearch className="w-4 h-4 text-amber-500" />}>
      {!needsValues(values.template) ? (
        <p className="text-xs text-gray-500">This template has nothing to fill in. Add a variable such as {'{{1}}'} to use contact fields.</p>
      ) : (
        <>
          <p className="text-xs text-gray-600">
            Choose once where each value comes from. You will not be asked again when you use this template.
          </p>
          {canUseFiles && (
            <Button type="button" variant="outline" size="sm" onClick={() => onChange(withFiles)}>
              Send the sample files from above
            </Button>
          )}
          <TemplateValueFields
            id="setup"
            draft={values}
            onChange={onChange}
            attributeKeys={contactFields.keys}
            fieldDefaults={contactFields.defaults}
            disabled={!canEdit}
          />
          <ContactFieldsPanel
            channelId={channelId}
            used={fieldsUsedIn(values)}
            contactFields={contactFields}
            canEdit={canEdit}
          />
        </>
      )}
    </TemplateSection>
  );
};
