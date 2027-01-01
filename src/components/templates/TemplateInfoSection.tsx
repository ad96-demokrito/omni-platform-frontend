import React from 'react';
import { GalleryHorizontal, MessageSquareText } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { TemplateFormState } from '../../utils/template-form';
import { languageLabel, TEMPLATE_LANGUAGES } from '../../utils/template-rules';
import { FIELD_CLASS, TemplateSection } from './TemplateSection';

interface TemplateFormSectionProps {
  form: TemplateFormState;
  onChange: (updates: Partial<TemplateFormState>) => void;
}

const KINDS = [
  { isCarousel: false, label: 'Standard', hint: 'One message with an optional file and buttons', icon: MessageSquareText },
  { isCarousel: true, label: 'Carousel', hint: 'A message with 2 to 10 cards to swipe, marketing only', icon: GalleryHorizontal },
] as const;

/** Kind, name, category and language. */
export const TemplateInfoSection: React.FC<TemplateFormSectionProps> = ({ form, onChange }) => {
  // A template made elsewhere can have a language that is not offered here.
  const isKnownLanguage = TEMPLATE_LANGUAGES.some((language) => language.code === form.language);
  return (
    <TemplateSection title="General">
      <div role="group" aria-label="Template type" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {KINDS.map(({ isCarousel, label, hint, icon: Icon }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            aria-pressed={form.isCarousel === isCarousel}
            onClick={() => onChange({ isCarousel })}
            className={cn(
              'p-3 flex items-start gap-3 rounded-xl border text-left transition-colors',
              form.isCarousel === isCarousel
                ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
                : 'border-gray-200 hover:border-gray-300'
            )}
          >
            <Icon className={cn('w-5 h-5 shrink-0', form.isCarousel === isCarousel ? 'text-primary-600' : 'text-gray-400')} />
            <span>
              <span className="block text-sm font-semibold text-gray-900">{label}</span>
              <span className="block text-xs text-gray-500">{hint}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="template-name" className="block text-xs font-semibold text-gray-700">
          Template name
        </label>
        <input
          id="template-name"
          type="text"
          placeholder="e.g. order_shipped_v1"
          maxLength={512}
          value={form.name}
          onChange={(e) => onChange({ name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_') })}
          className={FIELD_CLASS}
        />
        <p className="text-xs text-gray-500">Only your team sees it. Lowercase letters, numbers and underscores.</p>
      </div>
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
            <option value="MARKETING">Marketing (offers, promotions)</option>
            <option value="UTILITY">Utility (orders, alerts, updates)</option>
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
            {!isKnownLanguage && <option value={form.language}>{languageLabel(form.language)}</option>}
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
