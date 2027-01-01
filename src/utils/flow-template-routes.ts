import type { TemplateButtonAction, WhatsAppTemplate } from '../types';
import { getCarouselCardSpecs } from './carousel-template';

const buttonsOf = (template: WhatsAppTemplate): { type: string; text: string }[] => [
  ...(template.components?.find((c) => c.type === 'BUTTONS')?.buttons ?? []).map(({ type, text }) => ({
    type: String(type).toUpperCase(),
    text: text ?? '',
  })),
  ...getCarouselCardSpecs(template).flatMap((card) => card.buttons),
];

/** Labels a customer can answer with. Cards often share a label, and a tapped button comes back as its label. */
const replyLabels = (template: WhatsAppTemplate): Set<string> =>
  new Set(buttonsOf(template).flatMap(({ type, text }) => (type === 'QUICK_REPLY' && text ? [text] : [])));

/** One route for each answer. Website, call and copy buttons send nothing back, so a flow must not wait for them. */
export const createReplyRoutes = (template: WhatsAppTemplate): TemplateButtonAction[] =>
  Array.from(replyLabels(template), (buttonText) => ({ buttonText, next: '' }));

/** True for a route that waits for a button which sends nothing back. Older flows can have those. */
export function isRouteWithoutReply(template: WhatsAppTemplate, { buttonText }: TemplateButtonAction): boolean {
  const label = buttonText.trim();
  return !replyLabels(template).has(label) && buttonsOf(template).some((button) => button.text.trim() === label);
}
