import type { TemplateMediaValue } from '../components/common/TemplateMediaUploader';
import type { CarouselSendCard, TemplateComponent, TemplateNode, WhatsAppTemplate } from '../types';
import { getCarouselComponent } from './carousel-template';
import { getFillableHeader } from './template-message';
import { fillFromSetup, hasUsableSetup, startTemplateDraft } from './template-setup';

export type StepFileType = 'IMAGE' | 'VIDEO' | 'DOCUMENT';

/** A picture, video or document of a template step, before its link is known. */
export interface StepFile {
  type: StepFileType;
  storageKey?: string;
  /** A link the person entered, or the one saved with an upload. */
  link?: string;
  /** The file the template was approved with. Only an example: it is not what is sent. */
  sample?: string;
  /** File name or `{{variable}}`. */
  label?: string;
}

export interface StepFiles {
  header: StepFile | null;
  cards: StepFile[];
}

/** Meta can return an upload handle instead of a link, and a value can hold a {{variable}}. */
export const isShowableLink = (value: unknown): value is string =>
  typeof value === 'string' && /^(https?:|blob:|\/)/i.test(value) && !value.includes('{{');

const isFileType = (type: unknown): type is StepFileType => type === 'IMAGE' || type === 'VIDEO' || type === 'DOCUMENT';

const sampleOf = (components: TemplateComponent[] | undefined): string | undefined => {
  const sample = components?.find((c) => c.type?.toUpperCase() === 'HEADER')?.example?.header_handle?.[0];
  return isShowableLink(sample) ? sample : undefined;
};

const toFile = (type: StepFileType, value: TemplateMediaValue, sample: string | undefined): StepFile => ({
  type,
  storageKey: value.mediaStorageKey,
  link: isShowableLink(value.headerValue) ? value.headerValue : undefined,
  sample,
  label: value.filename || (value.headerValue?.includes('{{') ? value.headerValue : undefined),
});

/** The files of a template step: of its header and of its carousel cards. */
export function getStepFiles(step: {
  template: WhatsAppTemplate | undefined;
  headerType?: string | null;
  media: TemplateMediaValue;
  carouselCards: CarouselSendCard[];
}): StepFiles {
  const { template, headerType, media, carouselCards } = step;
  const templateCards = getCarouselComponent(template)?.cards;
  return {
    header: isFileType(headerType) ? toFile(headerType, media, sampleOf(template?.components)) : null,
    cards: carouselCards.map((card, i) => toFile(card.headerType, card, sampleOf(templateCards?.[i]?.components))),
  };
}

/** The files of a step on the canvas. A step that follows its template has no values of its own. */
export function getNodeFiles(node: TemplateNode, template: WhatsAppTemplate | undefined): StepFiles {
  if (!template) {
    return getStepFiles({ template, headerType: node.headerType, media: node, carouselCards: node.carouselCards ?? [] });
  }
  const draft =
    node.useTemplateSetup && hasUsableSetup(template)
      ? startTemplateDraft(template)
      : fillFromSetup(template, { ...node, params: node.templateParams });
  return getStepFiles({ ...draft, headerType: getFillableHeader(template) });
}
