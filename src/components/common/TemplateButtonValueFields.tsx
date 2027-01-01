import React from 'react';
import type { TemplateButtonValue, WhatsAppTemplate } from '../../types';
import { getButtonValueSpecs } from '../../utils/template-button-values';
import { TemplateValueInput } from '../campaigns/TemplateValueInput';
import { Input } from './Input';

interface TemplateButtonValueFieldsProps {
  /** Unique on the page; prefixes the ids of the fields. */
  id: string;
  template: WhatsAppTemplate;
  value: TemplateButtonValue[];
  onChange: (value: TemplateButtonValue[]) => void;
  /** Offers contact fields. Leave out when sending to one person. */
  attributeKeys?: string[];
  fieldDefaults?: Record<string, string>;
  disabled?: boolean;
}

/** Asks for the values of website and copy code buttons. Shows nothing when the template needs none. */
export const TemplateButtonValueFields: React.FC<TemplateButtonValueFieldsProps> = ({
  id,
  template,
  value,
  onChange,
  attributeKeys,
  fieldDefaults,
  disabled,
}) => {
  const specs = getButtonValueSpecs(template);
  if (specs.length === 0) return null;

  return (
    <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700 space-y-3">
      <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">Button values</h4>
      {specs.map(({ index, subType, label, hint }) => {
        const field = {
          id: `${id}-button-${index}`,
          label,
          value: value.find((v) => v.index === index)?.param ?? '',
          disabled,
        };
        const setParam = (param: string) =>
          onChange([...value.filter((v) => v.index !== index), { index, subType, param }].sort((a, b) => a.index - b.index));
        return (
          <div key={index} className="space-y-1">
            {attributeKeys ? (
              <TemplateValueInput {...field} onChange={setParam} attributeKeys={attributeKeys} fieldDefaults={fieldDefaults} />
            ) : (
              <Input {...field} onChange={(e) => setParam(e.target.value)} className="text-xs py-1.5" />
            )}
            <p className="text-[11px] text-gray-500 dark:text-gray-400 break-all">{hint}</p>
          </div>
        );
      })}
    </div>
  );
};
