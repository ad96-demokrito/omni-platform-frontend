import React from 'react';
import { Sparkles } from 'lucide-react';
import type { TemplateFormState } from '../../utils/template-form';
import { TEMPLATE_LANGUAGES } from '../../utils/template-rules';
import { Input } from '../common/Input';
import { ChoiceTabs, FIELD_CLASS, TemplateSection } from './TemplateSection';

interface TemplateFormSectionProps {
  form: TemplateFormState;
  onChange: (updates: Partial<TemplateFormState>) => void;
}

const KINDS = [
  { value: 'STANDARD', label: 'Standard' },
  { value: 'CAROUSEL', label: 'Carousel' },
] as const;

/** Kind, name, category and language. */
export const TemplateInfoSection: React.FC<TemplateFormSectionProps> = ({ form, onChange }) => {
  // A template made elsewhere can have a language that is not offered here.
  const isKnownLanguage = TEMPLATE_LANGUAGES.some((language) => language.code === form.language);
  return (
    <TemplateSection title="General" icon={<Sparkles className="w-4 h-4 text-primary-500" />}>
      <ChoiceTabs
        label="Template type"
        options={KINDS}
        value={form.isCarousel ? 'CAROUSEL' : 'STANDARD'}
        onChange={(kind) => onChange({ isCarousel: kind === 'CAROUSEL' })}
      />
      {form.isCarousel && (
        <p className="text-[11px] text-gray-500">
          A message with a row of 2 to 10 cards. Meta allows carousels only in the Marketing category.
        </p>
      )}
      <Input
        label="Template name"
        placeholder="e.g. order_shipped_v1"
        maxLength={512}
        value={form.name}
        onChange={(e) => onChange({ name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_') })}
        helperText="Lowercase letters, numbers and underscores."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <label htmlFor="template-category" className="block text-xs font-semibold text-gray-700">
            Category
          </label>
          <select
            id="template-category"
            value={form.isCarousel ? 'MARKETING' : form.category}
            onChange={(e) => onChange({ category: e.target.value as TemplateFormState['category'] })}
            disabled={form.isCarousel}
            className={FIELD_CLASS}
          >
            <option value="MARKETING">MARKETING (Offers & Promotions)</option>
            <option value="UTILITY">UTILITY (Orders, Alerts, Updates)</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="template-language" className="block text-xs font-semibold text-gray-700">
            Language
          </label>
          <select
            id="template-language"
            value={form.language}
            onChange={(e) => onChange({ language: e.target.value })}
            className={FIELD_CLASS}
          >
            {!isKnownLanguage && <option value={form.language}>{form.language}</option>}
            {TEMPLATE_LANGUAGES.map((language) => (
              <option key={language.code} value={language.code}>
                {language.label} ({language.code})
              </option>
            ))}
          </select>
        </div>
      </div>
    </TemplateSection>
  );
};
