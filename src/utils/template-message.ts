import type { TemplateMediaValue } from '../components/common/TemplateMediaUploader';
import type { CarouselSendCard, TemplateButtonValue, TemplateMessage, WhatsAppTemplate } from '../types';
import { buildInitialSendCards, getCarouselComponent, validateSendCards } from './carousel-template';
import { createButtonValues, getButtonValuesError } from './template-button-values';

/** Used when a contact has no name; the person can change or remove it. */
const DEFAULT_NAME_VALUE = '{{name|there}}';

/** A template being filled in on a campaign form. */
export interface TemplateDraft {
  template: WhatsAppTemplate;
  params: Record<string, string>;
  media: TemplateMediaValue;
  buttonParams: TemplateButtonValue[];
  carouselCards: CarouselSendCard[];
  /** The values are the ones saved with the template, and were not changed here. */
  usesSetup?: boolean;
}

type HeaderType = 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'VIDEO';

/** Templates with the same name exist once per language, so the name alone does not identify one. */
export const templateKey = (template: WhatsAppTemplate): string => `${template.name}:${template.language || 'en'}`;

const variablesIn = (text: string | undefined): string[] =>
  Array.from(new Set(Array.from((text ?? '').matchAll(/{{\s*(\d+)\s*}}/g), (match) => match[1])));

/** The header the sender must fill in: any media, or text with a variable. A fixed text header needs nothing. */
export function getFillableHeader(template: WhatsAppTemplate): HeaderType | null {
  const header = template.components?.find((c) => c.type === 'HEADER');
  if (!header) return null;
  const format = (header.format || 'TEXT').toUpperCase();
  if (format === 'TEXT') return variablesIn(header.text).length > 0 ? 'TEXT' : null;
  return format === 'IMAGE' || format === 'VIDEO' || format === 'DOCUMENT' ? format : null;
}

export function createTemplateDraft(template: WhatsAppTemplate): TemplateDraft {
  const body = template.components?.find((c) => c.type === 'BODY');
  return {
    template,
    params: Object.fromEntries(variablesIn(body?.text).map((key) => [key, key === '1' ? DEFAULT_NAME_VALUE : ''])),
    media: {},
    buttonParams: createButtonValues(template),
    carouselCards: getCarouselComponent(template) ? buildInitialSendCards(template) : [],
  };
}

/** What is still missing, or null when the template can be sent. */
export function getTemplateDraftError(draft: TemplateDraft): string | null {
  const headerType = getFillableHeader(draft.template);
  if (headerType && !draft.media.headerValue?.trim() && !draft.media.mediaStorageKey) {
    return headerType === 'TEXT' ? 'Enter a value for the template header' : `Add the header ${headerType.toLowerCase()}`;
  }
  const missing = Object.keys(draft.params).find((key) => !draft.params[key].trim());
  if (missing) return `Enter a value or choose a contact field for {{${missing}}}`;
  const buttonError = getButtonValuesError(draft.template, draft.buttonParams);
  if (buttonError) return buttonError;
  return getCarouselComponent(draft.template) ? validateSendCards(draft.template, draft.carouselCards) : null;
}

export function toTemplateMessage({ template, params, media, buttonParams, carouselCards }: TemplateDraft): TemplateMessage {
  const headerType = getFillableHeader(template);
  return {
    name: template.name,
    language: template.language || 'en',
    params,
    ...(headerType && {
      headerType,
      headerValue: media.headerValue || undefined,
      mediaStorageKey: media.mediaStorageKey || undefined,
      filename: headerType === 'DOCUMENT' ? media.filename || undefined : undefined,
    }),
    ...(buttonParams.length > 0 && { buttonParams }),
    ...(carouselCards.length > 0 && { carouselCards }),
  };
}

/** Shows how a message reads for a contact called Alex. */
export const fillSampleName = (text: string): string => text.replace(/{{\s*name\s*(?:\|[^{}]*)?}}/g, 'Alex');

/** A contact called Alex whose other fields are empty: those read as their fallback, or stay visible without one. */
export const fillForSample = (text: string): string =>
  fillSampleName(text).replace(/{{[^{}|]+\|([^{}]*)}}/g, (field, fallback: string) => fallback.trim() || field);
