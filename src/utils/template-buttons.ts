import type { TemplateButton } from '../types';

/** Form state for one template button, shared by the template create modal and carousel cards. */
export type TemplateButtonType = 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER' | 'COPY_CODE';

export interface ButtonFormState {
  id: string;
  type: TemplateButtonType;
  text: string;
  url?: string;
  urlType?: 'STATIC' | 'DYNAMIC';
  urlSample?: string;
  phoneNumber?: string;
  code?: string;
}

const DEFAULT_BUTTON_TEXT: Record<TemplateButtonType, string> = {
  QUICK_REPLY: 'Quick Reply',
  URL: 'Visit Website',
  PHONE_NUMBER: 'Call Support',
  COPY_CODE: 'Copy Code',
};

export function createButtonState(type: TemplateButtonType): ButtonFormState {
  return {
    id: `btn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    text: DEFAULT_BUTTON_TEXT[type],
    url: type === 'URL' ? 'https://example.com' : undefined,
    urlType: 'STATIC',
    urlSample: undefined,
    phoneNumber: type === 'PHONE_NUMBER' ? '+1' : undefined,
    code: type === 'COPY_CODE' ? 'OFFER20' : undefined,
  };
}

/** Reads a button of a saved or approved template back into the form. */
export function buttonFromComponent(button: TemplateButton): ButtonFormState {
  const sample = [button.example].flat()[0];
  const type = (button.type ?? '').toUpperCase() as TemplateButtonType;
  return {
    ...createButtonState(type),
    text: button.text ?? (type === 'COPY_CODE' ? DEFAULT_BUTTON_TEXT.COPY_CODE : ''),
    url: button.url,
    urlSample: type === 'URL' ? sample : undefined,
    phoneNumber: button.phone_number ?? button.phoneNumber,
    code: type === 'COPY_CODE' ? button.code ?? sample : undefined,
  };
}

/** The button as Meta and our server expect it. */
export function buttonToComponent(button: ButtonFormState): TemplateButton {
  const text = button.text.trim();
  if (button.type === 'COPY_CODE') {
    const code = button.code?.trim() ?? '';
    return { type: button.type, code, example: code };
  }
  if (button.type === 'PHONE_NUMBER') return { type: button.type, text, phone_number: button.phoneNumber?.trim() ?? '' };
  if (button.type !== 'URL') return { type: button.type, text };
  const url = button.url?.trim() ?? '';
  const sample = url.includes('{{1}}') ? button.urlSample?.trim() : '';
  return { type: button.type, text, url, ...(sample && { example: [sample] }) };
}
