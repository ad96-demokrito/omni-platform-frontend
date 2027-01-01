import React from 'react';
import { Layers } from 'lucide-react';
import type { TemplateFormState } from '../../utils/template-form';
import { TemplateMediaUploader } from '../common/TemplateMediaUploader';
import { ChoiceTabs, FIELD_CLASS, TemplateSection } from './TemplateSection';

interface TemplateHeaderSectionProps {
  form: TemplateFormState;
  onChange: (updates: Partial<TemplateFormState>) => void;
  disabled?: boolean;
}

const HEADER_TYPES = [
  { value: 'NONE', label: 'None' },
  { value: 'TEXT', label: 'Text' },
  { value: 'IMAGE', label: 'Image' },
  { value: 'VIDEO', label: 'Video' },
  { value: 'DOCUMENT', label: 'Document' },
] as const;

export const TemplateHeaderSection: React.FC<TemplateHeaderSectionProps> = ({ form, onChange, disabled }) => {
  const { headerType, headerText } = form;
  return (
    <TemplateSection
      title="Header (optional)"
      icon={<Layers className="w-4 h-4 text-indigo-500" />}
      aside={headerType === 'TEXT' ? `${headerText.length} / 60` : undefined}
    >
      <ChoiceTabs
        label="Header type"
        options={HEADER_TYPES}
        value={headerType}
        // A sample of one file type is not valid for another.
        onChange={(next) => next !== headerType && onChange({ headerType: next, headerMedia: {} })}
      />
      {headerType === 'TEXT' && (
        <>
          <input
            type="text"
            aria-label="Header text"
            maxLength={60}
            placeholder="e.g. Order Confirmation #{{1}}"
            value={headerText}
            onChange={(e) => onChange({ headerText: e.target.value })}
            className={FIELD_CLASS}
          />
          {headerText.includes('{{1}}') ? (
            <div className="space-y-1">
              <label htmlFor="header-sample" className="block text-[11px] font-semibold text-gray-700">
                Sample for {'{{1}}'}, for Meta's review
              </label>
              <input
                id="header-sample"
                type="text"
                placeholder="e.g. 12345"
                value={form.headerSample}
                onChange={(e) => onChange({ headerSample: e.target.value })}
                className={FIELD_CLASS}
              />
            </div>
          ) : (
            <p className="text-[11px] text-gray-500">The header can have one variable, {'{{1}}'}.</p>
          )}
        </>
      )}
      {headerType !== 'NONE' && headerType !== 'TEXT' && (
        <TemplateMediaUploader
          key={headerType}
          headerType={headerType}
          value={form.headerMedia}
          onChange={(headerMedia) => onChange({ headerMedia })}
          isReviewSample
          disabled={disabled}
          label={`Sample ${headerType.toLowerCase()}`}
          description={`Meta needs a sample ${headerType.toLowerCase()} to review the template.`}
        />
      )}
    </TemplateSection>
  );
};
