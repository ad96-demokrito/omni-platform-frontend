import React, { useMemo } from 'react';
import { fillForSample, getFillableHeader, type TemplateDraft } from '../../utils/template-message';
import { resolveTemplateMessage } from '../../utils/whatsapp-templates';
import { WhatsAppTemplateLivePreview } from '../channels/WhatsAppTemplateLivePreview';
import type { WhatsAppMessageData } from '../common/WhatsAppMessage';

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
    return {
      ...filled,
      headerText: filled.headerText && fillForSample(filled.headerText),
      headerFilename: media.filename,
      bodyText: fillForSample(filled.bodyText),
      carouselCards: filled.carouselCards.map((card) => ({ ...card, bodyText: card.bodyText && fillForSample(card.bodyText) })),
    };
  }, [draft]);

  return <WhatsAppTemplateLivePreview message={message} />;
};
