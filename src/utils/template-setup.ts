import type { ContactField, FlowReference, TemplateDraftContent, TemplateMessage, WhatsAppTemplate } from '../types';
import { buildInitialSendCards, getCarouselComponent } from './carousel-template';
import { getButtonValueSpecs } from './template-button-values';
import type { TemplateFormState } from './template-form';
import { createTemplateDraft, getFillableHeader, getTemplateDraftError, templateKey, toTemplateMessage, type TemplateDraft } from './template-message';

/** `{{city}}`, `{{contact.city}}` and `{{contact.attributes.city}}` all read the field `city` (as on the server). */
const FIELD_REFERENCE = /{{\s*(?:contact\.(?:attributes\.)?)?(\w+)\s*(?:\|([^{}]*))?}}/g;

/** Fills a template's value form from a saved setup. Values that no longer fit the template are left out. */
export function fillFromSetup(template: WhatsAppTemplate, setup: Partial<TemplateMessage> | null | undefined): TemplateDraft {
  const empty = createTemplateDraft(template);
  const headerType = getFillableHeader(template);
  const sentCards = setup?.carouselCards ?? [];
  const cards = getCarouselComponent(template) ? buildInitialSendCards(template) : [];
  return {
    template,
    params: Object.fromEntries(Object.keys(empty.params).map((key) => [key, setup?.params?.[key] ?? ''])),
    media:
      headerType && setup?.headerType === headerType
        ? { headerValue: setup.headerValue, mediaStorageKey: setup.mediaStorageKey, filename: setup.filename }
        : {},
    buttonParams: empty.buttonParams.map(
      (value) => setup?.buttonParams?.find((v) => v.index === value.index && v.subType === value.subType) ?? value
    ),
    carouselCards: cards.map((card, i) => {
      const saved = sentCards[i];
      if (!saved) return card;
      return {
        ...card,
        ...(saved.headerType === card.headerType && {
          headerValue: saved.headerValue,
          mediaStorageKey: saved.mediaStorageKey,
          filename: saved.filename,
        }),
        bodyParams: card.bodyParams?.map((value, v) => saved.bodyParams?.[v] ?? value),
        buttons: card.buttons?.map((button) =>
          button.subType === 'url'
            ? { ...button, param: saved.buttons?.find((b) => b.index === button.index)?.param ?? '' }
            : button
        ),
      };
    }),
  };
}

/** True when the template has saved values that are complete. */
export const hasUsableSetup = (template: WhatsAppTemplate): boolean =>
  Boolean(template.resolvedSetup) && !template.setupMissing;

/** A template just chosen for sending: with the values saved for it, or else with empty fields. */
export function startTemplateDraft(template: WhatsAppTemplate): TemplateDraft {
  if (!template.resolvedSetup) return createTemplateDraft(template);
  return { ...fillFromSetup(template, template.resolvedSetup), usesSetup: hasUsableSetup(template) };
}

/** Puts a template that was just changed in the place of its old version. */
export const replaceTemplate = (templates: WhatsAppTemplate[], changed: WhatsAppTemplate): WhatsAppTemplate[] =>
  templates.map((template) => (templateKey(template) === templateKey(changed) ? changed : template));

/** Keeps values with their button or card when these are moved, added or removed in the editor. */
export function followForm(
  setup: TemplateDraftContent['setup'],
  before: TemplateFormState,
  after: TemplateFormState
): TemplateDraftContent['setup'] {
  const { buttonParams, carouselCards } = setup as Partial<TemplateMessage>;
  return {
    ...setup,
    ...(buttonParams && {
      buttonParams: buttonParams.flatMap((value) => {
        const old = before.buttons[value.index];
        const index = after.buttons.findIndex((button) => button.id === old?.id);
        if (index < 0) return [];
        const isOldCode = value.subType === 'copy_code' && value.param === old.code?.trim();
        return [{ ...value, index, param: isOldCode ? after.buttons[index].code?.trim() ?? '' : value.param }];
      }),
    }),
    ...(carouselCards && {
      carouselCards: after.carousel.cards.map((card) => {
        const saved = carouselCards[before.carousel.cards.findIndex((old) => old.id === card.id)];
        return saved ?? { headerType: after.carousel.mediaType };
      }),
    }),
  } as TemplateDraftContent['setup'];
}

export const needsValues = (template: WhatsAppTemplate): boolean =>
  Object.keys(createTemplateDraft(template).params).length > 0 ||
  getFillableHeader(template) !== null ||
  getButtonValueSpecs(template).length > 0 ||
  Boolean(getCarouselComponent(template));

/** True when nothing was entered yet. A copy code counts only after it was changed: the form fills it in. */
function isUntouched({ template, params, media, buttonParams, carouselCards }: TemplateDraft): boolean {
  const samples = new Map(getButtonValueSpecs(template).map((spec) => [spec.index, spec.sample]));
  const values = [
    ...Object.values(params),
    media.headerValue,
    media.mediaStorageKey,
    ...buttonParams.map(({ index, param }) => (param === samples.get(index) ? '' : param)),
    ...carouselCards.flatMap((card) => [
      card.headerValue,
      card.mediaStorageKey,
      ...(card.bodyParams ?? []),
      ...(card.buttons ?? []).map((button) => button.param),
    ]),
  ];
  return values.every((value) => !value?.trim());
}

/** What to save with a draft: nothing while no value was chosen, so that the draft can be sent without values. */
export function toDraftSetup(values: TemplateDraft): TemplateMessage | Record<string, never> {
  const isEmpty = !needsValues(values.template) || (isUntouched(values) && getTemplateDraftError(values) !== null);
  return isEmpty ? {} : toTemplateMessage(values);
}

/** Every text in which a contact field can be used. */
function textsOf({ params, media, buttonParams, carouselCards }: TemplateDraft): string[] {
  return [
    ...Object.values(params),
    media.mediaStorageKey ? '' : media.headerValue ?? '',
    ...buttonParams.map((value) => value.param),
    ...carouselCards.flatMap((card) => [
      card.mediaStorageKey ? '' : card.headerValue ?? '',
      ...(card.bodyParams ?? []),
      ...(card.buttons ?? []).map((button) => button.param ?? ''),
    ]),
  ];
}

export interface UsedField {
  key: string;
  /** False when every use gives its own fallback, so the field's default is never needed. */
  needsDefault: boolean;
}

export function fieldsUsedIn(values: TemplateDraft): UsedField[] {
  const used = new Map<string, boolean>();
  for (const text of textsOf(values)) {
    for (const [, key, fallback] of text.matchAll(FIELD_REFERENCE)) {
      used.set(key, used.get(key) || !fallback?.trim());
    }
  }
  return Array.from(used, ([key, needsDefault]) => ({ key, needsDefault }));
}

/** A sample for Meta's review made from fallbacks and defaults, never from contact data. Blank when there is none. */
function sampleFor(value: string, fields: ContactField[]): string {
  const sample = value.replace(
    FIELD_REFERENCE,
    (_match, key: string, fallback?: string) =>
      fallback?.trim() || fields.find((field) => field.key === key)?.defaultValue || '{{'
  );
  return sample.includes('{{') ? '' : sample.trim();
}

/** Fills in the samples that are empty or were filled in from the previous value. */
export function withSamples(
  form: TemplateFormState,
  before: TemplateDraft,
  after: TemplateDraft,
  fields: ContactField[]
): TemplateFormState {
  const next = (current: string | undefined, oldValue: string | undefined, newValue: string | undefined): string => {
    const sample = current ?? '';
    const isAutomatic = !sample.trim() || sample === sampleFor(oldValue ?? '', fields);
    return isAutomatic ? sampleFor(newValue ?? '', fields) || sample : sample;
  };
  const param = (values: TemplateDraft, index: number) => values.buttonParams.find((v) => v.index === index)?.param;
  return {
    ...form,
    bodySamples: {
      ...form.bodySamples,
      ...Object.fromEntries(
        Object.keys(after.params).map((key) => [key, next(form.bodySamples[key], before.params[key], after.params[key])])
      ),
    },
    headerSample:
      form.headerType === 'TEXT'
        ? next(form.headerSample, before.media.headerValue, after.media.headerValue)
        : form.headerSample,
    buttons: form.buttons.map((button, index) =>
      button.type === 'URL' ? { ...button, urlSample: next(button.urlSample, param(before, index), param(after, index)) } : button
    ),
  };
}

/** The question to ask before a change reaches published flows, or null when it reaches none. */
export function describeLiveFlows(flows: FlowReference[]): string | null {
  if (flows.length === 0) return null;
  const names = flows.slice(0, 5).map((flow) => `"${flow.name}"`).join(', ');
  const more = flows.length > 5 ? ` and ${flows.length - 5} more` : '';
  const count = flows.length === 1 ? '1 published flow uses' : `${flows.length} published flows use`;
  return `${count} these values and will send the new ones at once: ${names}${more}. Campaigns that already exist do not change.`;
}
