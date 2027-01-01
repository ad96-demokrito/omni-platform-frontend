import type { TemplateButtonValue, WhatsAppTemplate } from '../types';

/** A button that needs a value at send time. Carousel cards have their own (see carousel-template.ts). */
export interface ButtonValueSpec {
  index: number;
  subType: TemplateButtonValue['subType'];
  label: string;
  hint: string;
  /** The code approved with the template. */
  sample: string;
}

export function getButtonValueSpecs(template: WhatsAppTemplate | null | undefined): ButtonValueSpec[] {
  const buttons = template?.components?.find((c) => c.type === 'BUTTONS')?.buttons ?? [];
  return buttons.flatMap((button, index): ButtonValueSpec[] => {
    if (button.type === 'COPY_CODE') {
      const sample = [button.example].flat()[0] ?? '';
      return [{ index, subType: 'copy_code', label: 'Code to copy', hint: 'At most 20 characters', sample }];
    }
    if (button.type !== 'URL' || !button.url?.includes('{{')) return [];
    const hint = `Added to the end of ${button.url.split('{{')[0]}`;
    return [{ index, subType: 'url', label: `Link of “${button.text || 'Website'}”`, hint, sample: '' }];
  });
}

export const createButtonValues = (template: WhatsAppTemplate): TemplateButtonValue[] =>
  getButtonValueSpecs(template).map(({ index, subType, sample }) => ({ index, subType, param: sample }));

/** What is still missing, or null. */
export function getButtonValuesError(
  template: WhatsAppTemplate | null | undefined,
  values: TemplateButtonValue[]
): string | null {
  const missing = getButtonValueSpecs(template).find(
    (spec) => !values.find((value) => value.index === spec.index)?.param.trim()
  );
  return missing ? `Enter a value for: ${missing.label}` : null;
}
