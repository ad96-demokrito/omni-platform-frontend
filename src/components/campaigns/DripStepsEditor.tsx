import React from 'react';
import { Clock, Plus, Trash2 } from 'lucide-react';
import type { DripStep, WhatsAppTemplate } from '../../types';
import { getCarouselComponent } from '../../utils/carousel-template';
import { getTemplateDraftError, toTemplateMessage, type TemplateDraft } from '../../utils/template-message';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { TemplateMessageEditor } from './TemplateMessageEditor';

export interface DripStepDraft {
  id: string;
  delayHours: number;
  /** Used on channels without templates, such as Telegram. */
  text: string;
  /** Used on WhatsApp. */
  draft: TemplateDraft | null;
}

let lastStepId = 0;
export function createDripStep(delayHours: number): DripStepDraft {
  lastStepId += 1;
  return { id: `drip-step-${lastStepId}`, delayHours, text: '', draft: null };
}

export function getDripStepsError(steps: DripStepDraft[], usesTemplates: boolean): string | null {
  for (const [index, step] of steps.entries()) {
    const label = `Drip step ${index + 1}`;
    if (!usesTemplates) {
      if (!step.text.trim()) return `${label} needs a message`;
      continue;
    }
    if (!step.draft) return `${label} needs a template`;
    const problem = getTemplateDraftError(step.draft);
    if (problem) return `${label}: ${problem}`;
  }
  return null;
}

/** Call only when getDripStepsError found nothing. */
export const toDripSteps = (steps: DripStepDraft[], usesTemplates: boolean): DripStep[] =>
  steps.map(({ delayHours, text, draft }) =>
    usesTemplates && draft ? { delayHours, template: toTemplateMessage(draft) } : { delayHours, text: text.trim() }
  );

interface DripStepsEditorProps {
  steps: DripStepDraft[];
  onChange: (steps: DripStepDraft[]) => void;
  /** WhatsApp only delivers approved templates outside the 24-hour window. */
  usesTemplates: boolean;
  templates: WhatsAppTemplate[];
  isLoadingTemplates: boolean;
  attributeKeys: string[];
  channelId: string;
  onTemplateSaved: (template: WhatsAppTemplate) => void;
  disabled?: boolean;
}

export const DripStepsEditor: React.FC<DripStepsEditorProps> = ({
  steps,
  onChange,
  usesTemplates,
  templates,
  isLoadingTemplates,
  attributeKeys,
  channelId,
  onTemplateSaved,
  disabled,
}) => {
  const update = (id: string, changes: Partial<DripStepDraft>) =>
    onChange(steps.map((step) => (step.id === id ? { ...step, ...changes } : step)));
  // A step stores one template message without cards.
  const stepTemplates = templates.filter((template) => !getCarouselComponent(template));

  return (
    <div className="space-y-4">
      {steps.map((step, index) => (
        <div key={step.id} className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="purple" size="md">
                Step {index + 1}
              </Badge>
              <label className="flex items-center gap-1.5 text-xs text-gray-600">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                Send
                <input
                  type="number"
                  min="0"
                  value={step.delayHours}
                  onChange={(e) => update(step.id, { delayHours: Number(e.target.value) || 0 })}
                  disabled={disabled}
                  className="w-16 px-2 py-0.5 text-xs rounded-lg border border-gray-200 bg-white font-mono"
                />
                hours after {index === 0 ? 'the start' : 'the previous step'}
              </label>
            </div>

            {steps.length > 1 && (
              <button
                type="button"
                aria-label={`Remove step ${index + 1}`}
                onClick={() => onChange(steps.filter((other) => other.id !== step.id))}
                disabled={disabled}
                className="p-1 rounded text-gray-400 hover:text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {usesTemplates ? (
            <TemplateMessageEditor
              id={step.id}
              templates={stepTemplates}
              isLoading={isLoadingTemplates}
              draft={step.draft}
              onChange={(draft) => update(step.id, { draft })}
              attributeKeys={attributeKeys}
              channelId={channelId}
              onTemplateSaved={onTemplateSaved}
              disabled={disabled}
            />
          ) : (
            <textarea
              rows={2}
              aria-label={`Message of step ${index + 1}`}
              placeholder="Hi {{name|there}}, ..."
              value={step.text}
              onChange={(e) => update(step.id, { text: e.target.value })}
              disabled={disabled}
              className="w-full rounded-xl border border-gray-200 p-2.5 text-xs bg-white focus:outline-none focus:border-purple-500"
            />
          )}
        </div>
      ))}

      <Button
        variant="outline"
        size="sm"
        type="button"
        onClick={() => onChange([...steps, createDripStep(48)])}
        disabled={disabled}
        icon={<Plus className="w-4 h-4" />}
      >
        Add Next Drip Step
      </Button>
    </div>
  );
};
