import type { TemplateMediaValue } from '../components/common/TemplateMediaUploader';
import type { WhatsAppMessageData } from '../components/common/WhatsAppMessage';
import type {
  SavedTemplateDraft,
  TemplateCategory,
  TemplateComponent,
  TemplateDraftContent,
  TemplateHeaderFormat,
} from '../types';
import {
  buildCarouselComponent,
  carouselFromComponent,
  createInitialCarouselState,
  extractVariables,
  isCarouselComponent,
  mediaFromHeader,
  samplesFrom,
  toPreviewCards,
  validateCarouselForm,
  type CarouselFormState,
} from './carousel-template';
import { buttonFromComponent, buttonToComponent, type ButtonFormState } from './template-buttons';
import { getBodyTextError, getButtonError, getFooterTextError, getHeaderTextError } from './template-rules';

/** A template as the editor shows it. */
export interface TemplateFormState {
  name: string;
  category: Exclude<TemplateCategory, 'AUTHENTICATION'>;
  language: string;
  isCarousel: boolean;
  headerType: 'NONE' | TemplateHeaderFormat;
  headerText: string;
  headerSample: string;
  headerMedia: TemplateMediaValue;
  bodyText: string;
  /** By variable number. Samples of removed variables stay until the draft is loaded again. */
  bodySamples: Record<string, string>;
  footerText: string;
  buttons: ButtonFormState[];
  carousel: CarouselFormState;
}

export function formFromDraft(draft: Pick<SavedTemplateDraft, 'name' | 'language' | 'category' | 'components'>): TemplateFormState {
  const part = (type: TemplateComponent['type']) =>
    draft.components.find((component) => String(component.type).toUpperCase() === type);
  const header = part('HEADER');
  const body = part('BODY');
  const carousel = draft.components.find(isCarouselComponent);
  const headerType = header ? ((header.format || 'TEXT').toUpperCase() as TemplateHeaderFormat) : 'NONE';
  return {
    name: draft.name,
    category: draft.category,
    language: draft.language,
    isCarousel: Boolean(carousel),
    headerType,
    headerText: header?.text ?? '',
    headerSample: header?.example?.header_text?.[0] ?? '',
    headerMedia: headerType === 'NONE' || headerType === 'TEXT' ? {} : mediaFromHeader(header),
    bodyText: body?.text ?? '',
    bodySamples: samplesFrom(body),
    footerText: part('FOOTER')?.text ?? '',
    buttons: (part('BUTTONS')?.buttons ?? []).map(buttonFromComponent),
    carousel: carousel ? carouselFromComponent(carousel) : createInitialCarouselState(),
  };
}

function buildHeader({ headerType, headerText, headerSample, headerMedia }: TemplateFormState): TemplateComponent[] {
  if (headerType === 'NONE') return [];
  if (headerType === 'TEXT') {
    const sample = headerText.includes('{{1}}') ? headerSample.trim() : '';
    return [{ type: 'HEADER', format: 'TEXT', text: headerText.trim(), ...(sample && { example: { header_text: [sample] } }) }];
  }
  const { headerValue = '', mediaStorageKey, filename } = headerMedia;
  // The server turns the stored file or link into an upload for Meta.
  return [
    {
      type: 'HEADER',
      format: headerType,
      example: { header_handle: [headerValue] },
      ...(mediaStorageKey && { mediaStorageKey }),
      ...(filename && { filename }),
    },
  ];
}

/** The template's parts, also when they are incomplete. A carousel has no header, footer or buttons of its own. */
export function buildComponents(form: TemplateFormState): TemplateComponent[] {
  const variables = extractVariables(form.bodyText);
  const body: TemplateComponent = {
    type: 'BODY',
    text: form.bodyText.trim(),
    ...(variables.length > 0 && {
      example: { body_text: [variables.map((variable) => form.bodySamples[variable]?.trim() ?? '')] },
    }),
  };
  if (form.isCarousel) return [body, buildCarouselComponent(form.carousel)];
  return [
    ...buildHeader(form),
    body,
    ...(form.footerText.trim() ? [{ type: 'FOOTER' as const, text: form.footerText.trim() }] : []),
    ...(form.buttons.length > 0 ? [{ type: 'BUTTONS' as const, buttons: form.buttons.map(buttonToComponent) }] : []),
  ];
}

export const toDraftContent = (form: TemplateFormState, setup: TemplateDraftContent['setup']): TemplateDraftContent => ({
  name: form.name,
  language: form.language,
  category: form.isCarousel ? 'MARKETING' : form.category,
  components: buildComponents(form),
  setup,
});

/** What must still be changed before Meta can review the template, or null. The server checks it again. */
export function getTemplateFormError(form: TemplateFormState): string | null {
  if (!/^[a-z0-9_]{1,512}$/.test(form.name)) {
    return 'Enter a template name with lowercase letters, numbers and underscores.';
  }
  const bodyError = getBodyTextError(form.bodyText);
  if (bodyError) return bodyError;
  const noSample = extractVariables(form.bodyText).find((variable) => !form.bodySamples[variable]?.trim());
  if (noSample) return `Enter a sample for {{${noSample}}} in the body.`;
  if (form.isCarousel) return validateCarouselForm(form.carousel);

  if (form.headerType === 'TEXT') {
    const headerError = getHeaderTextError(form.headerText);
    if (headerError) return headerError;
    if (form.headerText.includes('{{1}}') && !form.headerSample.trim()) return 'Enter a sample for {{1}} in the header.';
  } else if (form.headerType !== 'NONE' && !form.headerMedia.headerValue && !form.headerMedia.mediaStorageKey) {
    return `Add a sample ${form.headerType.toLowerCase()} for the header.`;
  }
  const footerError = getFooterTextError(form.footerText);
  if (footerError) return footerError;
  for (const [index, button] of form.buttons.entries()) {
    const buttonError = getButtonError(button);
    if (buttonError) return `Button ${index + 1}: ${buttonError}`;
  }
  return null;
}

const fillSamples = (text: string, samples: Record<string, string>): string =>
  text.replace(/\{\{(\d+)\}\}/g, (variable, number: string) => samples[number]?.trim() || variable);

/** The message as the customer sees it, with the samples filled in. */
export const toPreviewMessage = (form: TemplateFormState): WhatsAppMessageData => {
  const bodyText = fillSamples(form.bodyText, form.bodySamples);
  if (form.isCarousel) return { bodyText, buttons: [], carouselCards: toPreviewCards(form.carousel) };
  return {
    headerType: form.headerType,
    headerText: fillSamples(form.headerText, { 1: form.headerSample }),
    headerMediaUrl: form.headerMedia.headerValue,
    headerFilename: form.headerMedia.filename,
    bodyText,
    footerText: form.footerText,
    buttons: form.buttons,
  };
};

/** The same for a saved draft or a template of the WhatsApp account. */
export const previewOfComponents = (components: TemplateComponent[] | undefined): WhatsAppMessageData =>
  toPreviewMessage(formFromDraft({ name: '', language: '', category: 'MARKETING', components: components ?? [] }));
