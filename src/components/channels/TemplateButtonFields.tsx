import React from 'react';
import { cn } from '../../lib/utils';
import type { ButtonFormState } from '../../utils/template-buttons';
import { COPY_CODE_MAX } from '../../utils/template-rules';
import { ChoiceTabs } from '../templates/TemplateSection';

interface TemplateButtonFieldsProps {
  button: ButtonFormState;
  onChange: (updates: Partial<ButtonFormState>) => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500';

/** The editable fields of one template button (label + type-specific value). */
export const TemplateButtonFields: React.FC<TemplateButtonFieldsProps> = ({ button, onChange }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
    {/* WhatsApp writes the text of a copy button itself */}
    {button.type !== 'COPY_CODE' && (
      <div className="space-y-1">
        <label className="block text-xs font-medium text-gray-700">
          Button text (25 characters at most)
        </label>
        <input
          type="text"
          maxLength={25}
          value={button.text}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder="e.g. Track Package"
          className={INPUT_CLASS}
          required
        />
      </div>
    )}

    {button.type === 'PHONE_NUMBER' && (
      <div className="space-y-1">
        <label className="block text-xs font-medium text-gray-700">
          Phone number with country code
        </label>
        <input
          type="text"
          value={button.phoneNumber || ''}
          onChange={(e) => onChange({ phoneNumber: e.target.value })}
          placeholder="+18005550199"
          className={INPUT_CLASS}
          required
        />
      </div>
    )}

    {button.type === 'COPY_CODE' && (
      <div className="space-y-1">
        <label className="block text-xs font-medium text-gray-700">
          Code to copy ({COPY_CODE_MAX} characters at most)
        </label>
        <input
          type="text"
          value={button.code || ''}
          onChange={(e) => onChange({ code: e.target.value })}
          maxLength={COPY_CODE_MAX}
          placeholder="e.g. SUMMER2026"
          className={`${INPUT_CLASS} font-mono`}
          required
        />
      </div>
    )}

    {button.type === 'URL' && <LinkFields button={button} onChange={onChange} />}
  </div>
);

const VARIABLE = '{{1}}';
const LINK_TYPES = [
  { value: 'STATIC', label: 'Static' },
  { value: 'DYNAMIC', label: 'Dynamic' },
] as const;

/** Meta's two kinds of link. A dynamic one is stored as the address followed by {{1}}. */
const LinkFields: React.FC<TemplateButtonFieldsProps> = ({ button, onChange }) => {
  const url = button.url ?? '';
  const isDynamic = url.includes(VARIABLE);
  const address = url.endsWith(VARIABLE) ? url.slice(0, -VARIABLE.length) : url;
  const sample = button.urlSample?.trim();

  const changeAddress = (next: string) => {
    const text = next.trim();
    onChange({ url: isDynamic && !text.endsWith(VARIABLE) ? text + VARIABLE : text });
  };

  return (
    <div className="space-y-2.5 sm:col-span-2">
      <div className="space-y-1">
        <span className="block text-xs font-medium text-gray-700">Link type</span>
        <ChoiceTabs
          label="Link type"
          options={LINK_TYPES}
          value={isDynamic ? 'DYNAMIC' : 'STATIC'}
          onChange={(type) => {
            const fixed = url.split(VARIABLE).join('');
            onChange({ url: type === 'DYNAMIC' ? fixed + VARIABLE : fixed });
          }}
        />
        <p className="text-xs text-gray-500">
          {isDynamic
            ? 'The end of the link differs per customer, for example an order number.'
            : 'Every customer opens the same page.'}
        </p>
      </div>
      <label className="block space-y-1">
        <span className="block text-xs font-medium text-gray-700">Website address</span>
        <span className="flex items-stretch">
          <input
            type="text"
            value={address}
            onChange={(e) => changeAddress(e.target.value)}
            placeholder={isDynamic ? 'https://example.com/orders/' : 'https://example.com/offers'}
            className={cn(INPUT_CLASS, isDynamic && 'rounded-r-none')}
            required
          />
          {isDynamic && (
            <span className="flex items-center rounded-r-lg border border-l-0 border-gray-200 bg-primary-50 px-3 font-mono text-xs font-bold text-primary-700">
              {VARIABLE}
            </span>
          )}
        </span>
      </label>
      {isDynamic && (
        <label className="block space-y-1">
          <span className="block text-xs font-medium text-gray-700">
            Sample for {VARIABLE}, for Meta's review <span className="text-rose-500">*</span>
          </span>
          <input
            type="text"
            value={button.urlSample || ''}
            onChange={(e) => onChange({ urlSample: e.target.value })}
            placeholder="e.g. 12345"
            className={INPUT_CLASS}
            required
          />
          {address && sample && (
            <span className="block text-xs text-gray-500 break-all">
              The customer opens: {address}
              <strong className="font-semibold text-gray-700">{sample}</strong>
            </span>
          )}
        </label>
      )}
    </div>
  );
};
