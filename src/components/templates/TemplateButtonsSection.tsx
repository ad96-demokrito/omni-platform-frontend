import React from 'react';
import { Copy, CornerDownLeft, ExternalLink, Phone, Trash2 } from 'lucide-react';
import { createButtonState, type ButtonFormState, type TemplateButtonType } from '../../utils/template-buttons';
import { insertButton } from '../../utils/template-rules';
import { TemplateButtonFields } from '../channels/TemplateButtonFields';
import { TemplateSection } from './TemplateSection';

interface TemplateButtonsSectionProps {
  buttons: ButtonFormState[];
  onChange: (buttons: ButtonFormState[]) => void;
}

const MAX_BUTTONS = 10;
const BUTTON_TYPES: { type: TemplateButtonType; label: string; limit: number; icon: React.ElementType }[] = [
  { type: 'QUICK_REPLY', label: 'Quick Reply', limit: 10, icon: CornerDownLeft },
  { type: 'URL', label: 'Website Link', limit: 2, icon: ExternalLink },
  { type: 'PHONE_NUMBER', label: 'Call Number', limit: 1, icon: Phone },
  { type: 'COPY_CODE', label: 'Copy Code', limit: 1, icon: Copy },
];

export const TemplateButtonsSection: React.FC<TemplateButtonsSectionProps> = ({ buttons, onChange }) => (
  <TemplateSection
    title="Buttons (optional)"
    icon={<CornerDownLeft className="w-4 h-4 text-purple-500" />}
    aside={`${buttons.length} / ${MAX_BUTTONS}`}
  >
    {buttons.map((button, index) => (
      <div key={button.id} className="p-3 rounded-xl border border-gray-200 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-gray-500 uppercase">
            #{index + 1} {button.type.replace('_', ' ')}
          </span>
          <button
            type="button"
            onClick={() => onChange(buttons.filter((other) => other.id !== button.id))}
            aria-label={`Remove button ${index + 1}`}
            className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
        <TemplateButtonFields
          button={button}
          onChange={(updates) => onChange(buttons.map((other) => (other.id === button.id ? { ...other, ...updates } : other)))}
        />
      </div>
    ))}
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {BUTTON_TYPES.map(({ type, label, limit, icon: Icon }) => (
        <button
          key={type}
          type="button"
          onClick={() => onChange(insertButton(buttons, createButtonState(type)))}
          disabled={buttons.length >= MAX_BUTTONS || buttons.filter((button) => button.type === type).length >= limit}
          className="px-2.5 py-2 rounded-lg border border-gray-300 hover:border-primary-400 hover:bg-primary-50 text-gray-700 text-xs font-medium flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none"
        >
          <Icon className="w-3.5 h-3.5" />
          {label}
        </button>
      ))}
    </div>
  </TemplateSection>
);
