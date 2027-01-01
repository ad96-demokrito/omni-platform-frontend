import React from 'react';
import { Copy, ExternalLink, MousePointerClick, Phone } from 'lucide-react';
import type { TemplateButtonAction, WhatsAppTemplate } from '../../types';
import { previewButtons } from '../../utils/flow-template-routes';

interface TemplateStepButtonsProps {
  template: WhatsAppTemplate | undefined;
  routes: TemplateButtonAction[];
}

const ICONS: Record<string, React.ElementType> = { URL: ExternalLink, PHONE_NUMBER: Phone, COPY_CODE: Copy };

/** In the preview of a template step: the buttons the customer gets, and where the flow goes for each. */
export const TemplateStepButtons: React.FC<TemplateStepButtonsProps> = ({ template, routes }) => {
  const buttons = previewButtons(template, routes);
  if (buttons.length === 0) return null;
  return (
    <ul aria-label="Buttons the customer sees" className="border-t border-gray-100 divide-y divide-gray-100 bg-gray-50/50">
      {buttons.map(({ type, text, port }) => {
        const Icon = ICONS[type] ?? MousePointerClick;
        const next = port >= 0 ? routes[port].next : '';
        return (
          <li key={`${type}-${text}-${port}`} className="py-2 px-3 text-xs font-semibold text-sky-600 flex items-center justify-between gap-1.5">
            <span className="flex items-center gap-1.5 min-w-0">
              <Icon className="w-3.5 h-3.5 shrink-0 text-sky-500" />
              {text || 'Button'}
            </span>
            {next ? (
              <span className="text-[9px] font-mono text-purple-700 bg-purple-100/80 px-1.5 py-0.5 rounded font-bold">→ {next}</span>
            ) : (
              port >= 0 && <span className="text-[9px] text-gray-400 font-normal">Port: btn_{port}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
};
