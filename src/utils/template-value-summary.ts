import type { TemplateMessage } from '../types';

export interface TemplateValueLine {
  label: string;
  value: string;
}

/** A value that is exactly one contact field, with or without a text for when it is empty. */
const SINGLE_FIELD = /^{{\s*(?:contact\.(?:attributes\.)?)?(\w+)\s*(?:\|([^{}]*))?}}$/;

/** `{{city|your city}}` as "city, or “your city” when empty"; other texts stay as they are. */
function describeValue(value: string | undefined): string {
  const text = value?.trim() ?? '';
  const match = text.match(SINGLE_FIELD);
  if (!match) return text || '(empty)';
  const fallback = match[2]?.trim();
  return fallback ? `${match[1]}, or “${fallback}” when empty` : match[1];
}

const describeFile = (file: { mediaStorageKey?: string; filename?: string; headerValue?: string }): string =>
  file.mediaStorageKey ? file.filename || 'uploaded file' : describeValue(file.headerValue);

/** The values of a template message in words, one line each. */
export function describeTemplateValues(message: TemplateMessage): TemplateValueLine[] {
  const { params, headerType, buttonParams, carouselCards } = message;
  return [
    ...(headerType
      ? [{ label: `Header ${headerType.toLowerCase()}`, value: describeFile(message) }]
      : []),
    ...Object.entries(params ?? {}).map(([key, value]) => ({ label: `{{${key}}}`, value: describeValue(value) })),
    ...(buttonParams ?? []).map(({ index, subType, param }) => ({
      label: subType === 'copy_code' ? 'Code to copy' : `Button ${index + 1} link ending`,
      value: describeValue(param),
    })),
    ...(carouselCards ?? []).flatMap((card, i) => [
      { label: `Card ${i + 1} ${card.headerType.toLowerCase()}`, value: describeFile(card) },
      ...(card.bodyParams ?? []).map((value, v) => ({ label: `Card ${i + 1} {{${v + 1}}}`, value: describeValue(value) })),
      ...(card.buttons ?? []).flatMap((button) =>
        button.subType === 'url' && button.param !== undefined
          ? [{ label: `Card ${i + 1} link ending`, value: describeValue(button.param) }]
          : []
      ),
    ]),
  ];
}
