import React from 'react';
import { WhatsAppMessage, type WhatsAppMessageData } from '../common/WhatsAppMessage';

interface WhatsAppTemplateLivePreviewProps {
  message: WhatsAppMessageData;
  /** Shown at the top, as in a chat. */
  businessName?: string;
}

/** A WhatsApp chat with this one message, as the customer sees it. */
export const WhatsAppTemplateLivePreview: React.FC<WhatsAppTemplateLivePreviewProps> = ({
  message,
  businessName = 'Your business',
}) => (
  <figure className="space-y-2">
    <figcaption className="text-sm font-semibold text-gray-900">What your customer sees</figcaption>
    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
      <div className="bg-[#008069] px-4 py-2.5 flex items-center gap-2.5 text-white">
        <span aria-hidden className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
          {businessName.slice(0, 1).toUpperCase()}
        </span>
        <span className="text-sm font-medium truncate">{businessName}</span>
      </div>
      <div className="p-4 min-h-[220px] max-h-[65vh] overflow-y-auto bg-[#efeae2]">
        <WhatsAppMessage message={message} />
      </div>
    </div>
    <p className="text-xs text-gray-500">The look can differ a little between phones.</p>
  </figure>
);
