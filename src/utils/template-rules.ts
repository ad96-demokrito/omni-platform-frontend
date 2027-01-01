import type { ButtonFormState } from './template-buttons';

/**
 * Meta's rules for new templates. The server checks them again
 * (backend/src/modules/whatsapp-onboarding/standard-template.ts): keep both in step.
 */
export const COPY_CODE_MAX = 20;

/** Template languages offered in the form, with Meta's codes. */
export const TEMPLATE_LANGUAGES = [
  { code: 'en_US', label: 'English (US)' },
  { code: 'en_GB', label: 'English (UK)' },
  { code: 'es', label: 'Spanish' },
  { code: 'es_ES', label: 'Spanish (Spain)' },
  { code: 'es_MX', label: 'Spanish (Mexico)' },
  { code: 'pt_BR', label: 'Portuguese (Brazil)' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'it', label: 'Italian' },
  { code: 'id', label: 'Indonesian' },
  { code: 'hi', label: 'Hindi' },
  { code: 'ar', label: 'Arabic' },
  { code: 'tr', label: 'Turkish' },
  { code: 'ru', label: 'Russian' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
  { code: 'zh_CN', label: 'Chinese (Simplified)' },
  { code: 'zh_TW', label: 'Chinese (Traditional)' },
  { code: 'vi', label: 'Vietnamese' },
  { code: 'th', label: 'Thai' },
  { code: 'ms', label: 'Malay' },
  { code: 'nl', label: 'Dutch' },
  { code: 'pl', label: 'Polish' },
];

const languageNames = new Intl.DisplayNames(['en'], { type: 'language' });

/** "English (US)" for `en_US`, also for languages that are not offered here. */
export function languageLabel(code = ''): string {
  const offered = TEMPLATE_LANGUAGES.find((language) => language.code === code);
  if (offered) return offered.label;
  try {
    return languageNames.of(code.replace('_', '-')) ?? code;
  } catch {
    return code; // not a language code
  }
}

const placeholders = (text: string): string[] =>
  Array.from(new Set(Array.from(text.matchAll(/\{\{([^{}]*)\}\}/g), (match) => match[1])));

/** Problems with the body text itself, or null. Samples are checked by the form. */
export function getBodyTextError(bodyText: string): string | null {
  const text = bodyText.trim();
  if (!text) return 'Body text is required.';
  const variables = placeholders(text);
  if (variables.some((variable) => !/^\d+$/.test(variable))) return 'Variables must be numbers, such as {{1}}.';
  const numbers = variables.map(Number).sort((a, b) => a - b);
  if (numbers.some((number, i) => number !== i + 1)) {
    return 'Variables must be numbered {{1}}, {{2}}, … without gaps.';
  }
  return /^\{\{\d+\}\}/.test(text) || /\{\{\d+\}\}$/.test(text)
    ? 'The body text cannot start or end with a variable. Add a word or punctuation mark.'
    : null;
}

export function getHeaderTextError(headerText: string): string | null {
  if (!headerText.trim()) return 'Header text is required.';
  const variables = placeholders(headerText);
  return variables.length > 1 || (variables.length === 1 && variables[0] !== '1')
    ? 'The header supports one variable, {{1}}.'
    : null;
}

export const getFooterTextError = (footerText: string): string | null =>
  footerText.includes('{{') ? 'The footer cannot contain variables.' : null;

/** Adds a button; quick replies stay next to each other, as Meta requires. */
export function insertButton(buttons: ButtonFormState[], button: ButtonFormState): ButtonFormState[] {
  const lastReply = buttons.map((b) => b.type).lastIndexOf('QUICK_REPLY');
  const position = button.type === 'QUICK_REPLY' && lastReply >= 0 ? lastReply + 1 : buttons.length;
  return [...buttons.slice(0, position), button, ...buttons.slice(position)];
}

export function getButtonError(button: ButtonFormState): string | null {
  if (button.type === 'COPY_CODE') {
    const code = button.code?.trim() ?? '';
    return !code || code.length > COPY_CODE_MAX ? `Enter a code of ${COPY_CODE_MAX} characters or fewer.` : null;
  }
  if (!button.text.trim()) return 'Every button needs text.';
  if (button.type === 'PHONE_NUMBER' && !button.phoneNumber?.trim()) return 'Enter a phone number for the call button.';
  if (button.type === 'URL') {
    const url = button.url?.trim() ?? '';
    if (!/^https?:\/\//i.test(url)) return 'Website buttons must start with http:// or https://.';
    const variables = url.match(/\{\{[^{}]*\}\}/g) ?? [];
    if (variables.length > 1 || (variables.length === 1 && !url.endsWith('{{1}}'))) {
      return 'A website button supports one variable, {{1}}, at the end of the link.';
    }
    if (variables.length === 1 && !button.urlSample?.trim()) return 'Enter a sample value for the website button.';
  }
  return null;
}
