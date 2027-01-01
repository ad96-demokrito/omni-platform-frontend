import React from 'react';
import type { WhatsAppMessageData } from '../common/WhatsAppMessage';
import { WhatsAppMessage } from '../common/WhatsAppMessage';

interface TemplateCardProps {
  /** The name, as a link or button that opens the template. */
  title: React.ReactNode;
  badge?: React.ReactNode;
  /** Category, language and so on. */
  details: React.ReactNode;
  message: WhatsAppMessageData;
  /** Covers the message, so that a click on it opens the template. */
  cover: React.ReactNode;
  notes?: React.ReactNode;
  actions?: React.ReactNode;
}

/** A template or draft in the list, with its message as the customer sees it. */
export const TemplateCard: React.FC<TemplateCardProps> = ({ title, badge, details, message, cover, notes, actions }) => (
  <li className="flex flex-col rounded-2xl border border-gray-200 bg-white overflow-hidden transition-shadow hover:shadow-md">
    <div className="p-4 pb-3 space-y-1">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 text-sm font-semibold text-gray-900 break-words">{title}</div>
        {badge}
      </div>
      <p className="text-xs text-gray-500">{details}</p>
    </div>
    <div className="relative flex-1 min-h-[12rem] max-h-[27rem] overflow-hidden bg-[#efeae2] p-3">
      <WhatsAppMessage message={message} isStatic />
      {/* Fades out a long message; not visible below a short one */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#efeae2] to-transparent" />
      {cover}
    </div>
    {notes}
    {actions && <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-gray-100 p-3">{actions}</div>}
  </li>
);

/** Over the message in a card. */
export const CARD_COVER_CLASS = 'absolute inset-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500';
export const CARD_TITLE_CLASS = 'text-left break-all hover:text-primary-600';
