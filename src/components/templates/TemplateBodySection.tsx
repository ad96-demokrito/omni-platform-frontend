import React, { useRef } from 'react';
import { AlertCircle, Bold, Code, Italic, Plus, Strikethrough } from 'lucide-react';
import { extractVariables } from '../../utils/carousel-template';
import type { TemplateFormState } from '../../utils/template-form';
import { getBodyTextError } from '../../utils/template-rules';
import { FIELD_CLASS, TemplateSection } from './TemplateSection';

interface TemplateBodySectionProps {
  form: TemplateFormState;
  onChange: (updates: Partial<TemplateFormState>) => void;
}

const BODY_MAX = 1024;
const FORMATS = [
  { label: 'Bold', mark: '*', icon: Bold },
  { label: 'Italic', mark: '_', icon: Italic },
  { label: 'Strike', mark: '~', icon: Strikethrough },
  { label: 'Code', mark: '```', icon: Code },
];

/** The message text with its variables, and a sample of each for Meta's review. */
export const TemplateBodySection: React.FC<TemplateBodySectionProps> = ({ form, onChange }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { bodyText, bodySamples } = form;
  const variables = extractVariables(bodyText);
  const warning = bodyText.trim() ? getBodyTextError(bodyText) : null;
  const nextVariable = `{{${variables.length + 1}}}`;

  /** Replaces the selection, then selects `length` characters from `offset` inside the new text. */
  const replaceSelection = (build: (selected: string) => { text: string; offset: number; length: number }) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const { selectionStart: start, selectionEnd: end } = textarea;
    const { text, offset, length } = build(bodyText.slice(start, end));
    const nextText = bodyText.slice(0, start) + text + bodyText.slice(end);
    if (nextText.length > BODY_MAX) return;
    onChange({ bodyText: nextText });
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + offset, start + offset + length);
    }, 0);
  };

  return (
    <TemplateSection
      title="Message"
      description="The main text. Use a variable such as {{1}} for what differs per customer, for example the name."
      aside={`${bodyText.length} / ${BODY_MAX}`}
    >
      <div className="flex flex-wrap items-center gap-1 bg-gray-100 p-1.5 rounded-lg">
        {FORMATS.map(({ label, mark, icon: Icon }) => (
          <button
            key={label}
            type="button"
            title={`${label} (${mark}text${mark})`}
            onClick={() =>
              replaceSelection((selected) => {
                const text = selected || 'text';
                return { text: `${mark}${text}${mark}`, offset: mark.length, length: text.length };
              })
            }
            className="p-1.5 rounded hover:bg-white text-gray-700 flex items-center gap-1 text-[11px] font-medium"
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => replaceSelection(() => ({ text: nextVariable, offset: nextVariable.length, length: 0 }))}
          className="ml-auto px-2 py-1 bg-primary-600 hover:bg-primary-700 text-white rounded text-[11px] font-semibold flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Add variable {nextVariable}
        </button>
      </div>
      <textarea
        ref={textareaRef}
        aria-label="Body text"
        rows={7}
        maxLength={BODY_MAX}
        placeholder="Hello *{{1}}*! Your order #{{2}} has been confirmed."
        value={bodyText}
        onChange={(e) => onChange({ bodyText: e.target.value })}
        className={`${FIELD_CLASS} leading-relaxed`}
      />
      {warning && (
        <p role="status" className="flex items-center gap-2 text-amber-700 text-xs bg-amber-50 p-2.5 rounded-lg border border-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {warning}
        </p>
      )}
      {variables.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Samples for Meta's review. They are filled in from the values you choose below, and you can change them.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {variables.map((variable) => (
              <div key={variable} className="flex items-center gap-2">
                <span className="px-2 py-1 bg-primary-50 text-primary-700 font-mono font-bold text-xs rounded shrink-0">
                  {`{{${variable}}}`}
                </span>
                <input
                  type="text"
                  aria-label={`Sample for {{${variable}}}`}
                  placeholder="Sample, e.g. John"
                  value={bodySamples[variable] ?? ''}
                  onChange={(e) => onChange({ bodySamples: { ...bodySamples, [variable]: e.target.value } })}
                  className={FIELD_CLASS}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </TemplateSection>
  );
};
