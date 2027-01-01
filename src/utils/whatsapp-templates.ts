import { CarouselSendCard, WhatsAppTemplate } from '../types';
import {
  CarouselPreviewCard,
  cardsFromTemplateComponent,
  isCarouselComponent,
  previewCardFromSent,
} from './carousel-template';

// Templates seen per channel, so message bubbles can show a template's full text. Two channels can use the same
// template name for different content, and one name exists once per language.
const templatesByChannel = new Map<string, WhatsAppTemplate[]>();

/** Replaces what is known about one channel's templates. */
export function registerChannelTemplates(channelId: string, templates: WhatsAppTemplate[]): void {
  templatesByChannel.set(channelId, templates);
}

/** Without a language (messages sent before it was stored) the first template with that name is used. */
export function findTemplate(
  templates: WhatsAppTemplate[],
  name: string | undefined,
  language?: string,
): WhatsAppTemplate | undefined {
  if (!name) return undefined;
  const wantedName = name.toLowerCase();
  const wantedLanguage = language?.toLowerCase();
  return templates.find(
    (t) =>
      t.name.toLowerCase() === wantedName &&
      (!wantedLanguage || (t.language || 'en').toLowerCase() === wantedLanguage),
  );
}

export interface ParsedTemplateDetails {
  templateName: string;
  category?: string;
  status?: string;
  headerType?: 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'VIDEO';
  headerText?: string;
  headerMediaUrl?: string;
  headerFilename?: string;
  bodyText: string;
  footerText?: string;
  buttons: Array<{
    type: 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER' | string;
    text: string;
    url?: string;
    phone_number?: string;
    /** The offer code of a Copy Code button. */
    code?: string;
  }>;
  /** Media cards of a carousel template (empty for standard templates). */
  carouselCards: CarouselPreviewCard[];
}

/** As the server sends a link value (backend template-button-values.ts, encodeLinkValue). */
const encodeLinkValue = (value: string): string =>
  encodeURI(value.trim().replace(/[\uD800-\uDFFF]/gu, ''))
    .replace(/%25([0-9a-f]{2})/gi, '%$1')
    .replace(/:/g, '%3A');

/** What is shown of a message whose template is not known: at least the values that were sent. */
function describeUnknownTemplate(params: Record<string, string> | any[] | undefined): string {
  const values = Object.values(params ?? {}).filter(Boolean);
  const sent = values.length > 0 ? `\nValues sent: ${values.join(', ')}` : '';
  return `The text of this template is not available. It may have been deleted in WhatsApp Manager.${sent}`;
}

/**
 * Resolves a WhatsApp template message into full renderable details, interpolating
 * any body parameters, determining media URLs, footers, and interactive action buttons.
 */
export function resolveTemplateMessage(options: {
  templateName?: string;
  templateParams?: Record<string, string> | any[];
  headerType?: 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'VIDEO';
  headerValue?: string;
  mediaUrl?: string;
  content?: Record<string, any>;
  rawText?: string;
  templateLanguage?: string;
  /** Templates to look in; without them, the ones registered for `channelId` are used. */
  knownTemplates?: WhatsAppTemplate[];
  channelId?: string;
  /** Per-send card data (media, body values); falls back to `content.carouselCards`. */
  carouselCards?: CarouselSendCard[];
}): ParsedTemplateDetails {
  const {
    templateParams,
    headerType: explicitHeaderType,
    headerValue: explicitHeaderValue,
    mediaUrl,
    content,
    rawText,
    knownTemplates,
  } = options;
  const sentCards: CarouselSendCard[] | undefined = options.carouselCards ?? content?.carouselCards;

  let templateName =
    options.templateName ||
    content?.templateName ||
    content?.template_name ||
    '';

  // If template name was embedded in rawText like "[Template: theater_ad]"
  if (!templateName && rawText && rawText.startsWith('[Template:')) {
    const match = rawText.match(/\[Template:\s*([a-zA-Z0-9_-]+)/i);
    if (match && match[1]) {
      templateName = match[1];
    }
  }

  // The wording stored with the message is what the customer got; the template may have changed since.
  const stored: Pick<WhatsAppTemplate, 'components'> & Partial<WhatsAppTemplate> | undefined = content?.template;
  const template = stored ?? findTemplate(
    knownTemplates ?? templatesByChannel.get(options.channelId ?? '') ?? [],
    templateName,
    options.templateLanguage ?? content?.templateLanguage,
  );

  let headerType: 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'VIDEO' | undefined =
    explicitHeaderType || content?.headerType;
  let headerText: string | undefined;
  let headerMediaUrl: string | undefined =
    explicitHeaderValue || mediaUrl || content?.headerValue || content?.mediaUrl;
  let bodyText = content?.bodyText || content?.text || '';
  let footerText: string | undefined = content?.footerText;
  let buttons: ParsedTemplateDetails['buttons'] = content?.buttons || [];
  let carouselCards: CarouselPreviewCard[] = [];

  if (template) {
    for (const comp of template.components) {
      if (isCarouselComponent(comp)) {
        carouselCards = cardsFromTemplateComponent(comp, sentCards);
      } else if (comp.type === 'HEADER') {
        if (!headerType) {
          headerType = (comp.format as any) || (comp.text ? 'TEXT' : undefined);
        }
        if (comp.format === 'TEXT' || (!comp.format && comp.text)) {
          const title = explicitHeaderValue || content?.headerValue;
          headerText = comp.text?.replace(/\{\{\s*\w+\s*\}\}/, (variable) => title || variable);
        }
      } else if (comp.type === 'BODY') {
        if (!bodyText || bodyText.startsWith('[Template:')) {
          bodyText = comp.text || '';
        }
      } else if (comp.type === 'FOOTER') {
        if (!footerText) {
          footerText = comp.text;
        }
      } else if (comp.type === 'BUTTONS') {
        if (!buttons || buttons.length === 0) {
          buttons = (comp.buttons || []).map((b) => ({
            type: b.type,
            text: b.text || '',
            url: b.url,
            phone_number: b.phone_number || b.phoneNumber,
          }));
        }
      }
    }
  }

  // Template definition unknown to the client: still show the cards that were sent.
  if (carouselCards.length === 0 && Array.isArray(sentCards) && sentCards.length > 0) {
    carouselCards = sentCards.map(previewCardFromSent);
  }

  // Parameter Interpolation: Replace {{1}}, {{2}}, etc. or {{name}}, etc.
  if (bodyText) {
    const params = templateParams || content?.templateParams;
    if (params) {
      if (Array.isArray(params)) {
        params.forEach((val, idx) => {
          const re = new RegExp(`\\{\\{${idx + 1}\\}\\}`, 'g');
          bodyText = bodyText.replace(re, () => String(val ?? ''));
        });
      } else if (typeof params === 'object') {
        Object.entries(params).forEach(([key, val]) => {
          // Handle numeric keys {{1}}, {{2}} or named keys {{name}}
          const numKey = Number(key);
          const pattern = !isNaN(numKey) ? `\\{\\{${numKey}\\}\\}` : `\\{\\{${key}\\}\\}`;
          bodyText = bodyText.replace(new RegExp(pattern, 'g'), () => String(val ?? ''));
        });
      }
    }
  }

  // Fallback bodyText if still empty
  if (!bodyText) {
    bodyText =
      rawText && !rawText.startsWith('[Template:')
        ? rawText
        : describeUnknownTemplate(templateParams || content?.templateParams);
  }

  const buttonValues: { index: number; param: string }[] = content?.buttonParams ?? [];
  buttons = buttons.map((button, index) => {
    const value = buttonValues.find((v) => v.index === index)?.param;
    if (!value) return button;
    if (button.type === 'COPY_CODE') return { ...button, code: value };
    return { ...button, url: button.url?.replace(/\{\{\s*\w+\s*\}\}/, () => encodeLinkValue(value)) };
  });

  return {
    templateName: templateName || 'WhatsApp Template',
    category: template?.category,
    status: template?.status,
    headerType,
    headerText,
    headerMediaUrl: headerType === 'TEXT' ? undefined : headerMediaUrl,
    headerFilename: content?.filename,
    bodyText,
    footerText,
    buttons,
    carouselCards,
  };
}
