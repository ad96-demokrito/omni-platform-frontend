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

/** The flow compares an answer with a route without looking at capitals. */
const normalize = (label: string): string => label.trim().toLowerCase();

/**
 * True for a route of a quick reply that the template does not have: added by hand, renamed in the template, or a
 * website or call button. The flow would wait for a tap that cannot come. A route without a text is not saved.
 */
export const isRouteWithoutButton = (template: WhatsAppTemplate, { buttonText }: TemplateButtonAction): boolean =>
  buttonText.trim() !== '' && ![...replyLabels(template)].some((label) => normalize(label) === normalize(buttonText));

/** Routes for the quick replies that have none yet. */
export const missingReplyRoutes = (template: WhatsAppTemplate, routes: TemplateButtonAction[]): TemplateButtonAction[] =>
  createReplyRoutes(template).filter(
    ({ buttonText }) => !routes.some((route) => normalize(route.buttonText) === normalize(buttonText))
  );

/**
 * The buttons the customer gets, each label once, with the position of its route or -1. Without the template only the
 * routes are known.
 */
export function previewButtons(
  template: WhatsAppTemplate | undefined,
  routes: TemplateButtonAction[]
): { type: string; text: string; port: number }[] {
  if (!template) return routes.map(({ buttonText }, port) => ({ type: 'QUICK_REPLY', text: buttonText, port }));
  const unique = new Map(buttonsOf(template).map((button) => [`${button.type} ${button.text}`, button]));
  return Array.from(unique.values(), ({ type, text }) => ({
    type,
    // WhatsApp writes the label of a copy button itself
    text: type === 'COPY_CODE' ? 'Copy offer code' : text,
    port: type === 'QUICK_REPLY' ? routes.findIndex((route) => normalize(route.buttonText) === normalize(text)) : -1,
  }));
}
