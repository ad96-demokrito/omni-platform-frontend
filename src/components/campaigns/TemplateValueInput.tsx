import React from 'react';
import { Input } from '../common/Input';

const BUILT_IN_FIELDS = ['name', 'phone', 'email'];
/** A value that is exactly one contact field, with or without a fallback. */
const SINGLE_FIELD = /^{{\s*([\w.]+)\s*(?:\|([^{}]*))?}}$/;

interface TemplateValueInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Custom contact fields of this workspace. */
  attributeKeys: string[];
  /** Defaults by contact field, used when the contact has no value and no other text is given here. */
  fieldDefaults?: Record<string, string>;
  disabled?: boolean;
}

/** One template variable: fixed text or a contact field, and what to write when that field is empty. */
export const TemplateValueInput: React.FC<TemplateValueInputProps> = ({
  id,
  label,
  value,
  onChange,
  attributeKeys,
  fieldDefaults,
  disabled,
}) => {
  const fields = Array.from(new Set([...BUILT_IN_FIELDS, ...attributeKeys.filter((key) => /^\w+$/.test(key))]));
  const match = value.trim().match(SINGLE_FIELD);
  const setField = (field: string, fallback: string) => {
    const cleanFallback = fallback.replace(/[{}|]/g, '');
    onChange(cleanFallback ? `{{${field}|${cleanFallback}}}` : `{{${field}}}`);
  };

  const fieldDefault = match && fieldDefaults?.[match[1].split('.').pop() ?? ''];
  const emptyNote = fieldDefault
    ? `Contacts without a value for ${match[1]} get the default “${fieldDefault}”.`
    : match && `Contacts without a value for ${match[1]} will not be messaged.`;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[11px] font-semibold text-gray-700">
        {label}
      </label>
      <div className="flex gap-2">
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Text, or choose a contact field"
          className="text-xs py-1.5"
          disabled={disabled}
        />
        <select
          aria-label={`Contact field for ${label}`}
          value=""
          onChange={(e) => setField(e.target.value, match?.[2] ?? '')}
          disabled={disabled}
          className="shrink-0 w-36 rounded-xl border border-gray-200 px-2 py-1.5 text-xs bg-white"
        >
          <option value="" disabled>
            Contact field
          </option>
          {fields.map((field) => (
            <option key={field} value={field}>
              {field}
            </option>
          ))}
        </select>
      </div>
      {match && (
        <Input
          id={`${id}-fallback`}
          aria-label={`Used for ${label} when ${match[1]} is empty`}
          value={match[2] ?? ''}
          onChange={(e) => setField(match[1], e.target.value)}
          placeholder={`If ${match[1]} is empty, write (for example "there")`}
          helperText={match[2]?.trim() ? undefined : emptyNote ?? undefined}
          className="text-xs py-1.5"
          disabled={disabled}
        />
      )}
    </div>
  );
};
