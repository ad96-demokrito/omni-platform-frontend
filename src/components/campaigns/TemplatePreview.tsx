import React, { useMemo } from 'react';
import { fillSampleName, getFillableHeader, type TemplateDraft } from '../../utils/template-message';
import { resolveTemplateMessage } from '../../utils/whatsapp-templates';
import { WhatsAppTemplateLivePreview } from '../channels/WhatsAppTemplateLivePreview';
import type { WhatsAppMessageData } from '../common/WhatsAppMessage';

/** A contact called Alex whose other fields are empty: those read as their fallback, or stay visible without one. */
const fillForSample = (text: string): string =>
  fillSampleName(text).replace(/{{[^{}|]+\|([^{}]*)}}/g, (field, fallback: string) => fallback.trim() || field);

/** How the filled-in template will look in WhatsApp. */
export const TemplatePreview: React.FC<{ draft: TemplateDraft }> = ({ draft }) => {
  const message = useMemo((): WhatsAppMessageData => {
    const { template, params, media, carouselCards } = draft;
    const filled = resolveTemplateMessage({
      templateName: template.name,
      templateLanguage: template.language,
      templateParams: params,
      headerType: getFillableHeader(template) ?? undefined,
      headerValue: media.headerValue || '',
      knownTemplates: [template],
      carouselCards,
    });
    const headerText = filled.headerText?.replace(/{{\s*\d+\s*}}/, (variable) => media.headerValue || variable);
    return {
      ...filled,
      headerText: headerText && fillForSample(headerText),
      headerFilename: media.filename,
      bodyText: fillForSample(filled.bodyText),
      carouselCards: filled.carouselCards.map((card) => ({ ...card, bodyText: card.bodyText && fillForSample(card.bodyText) })),
    };
  }, [draft]);

  return <WhatsAppTemplateLivePreview message={message} />;
};
