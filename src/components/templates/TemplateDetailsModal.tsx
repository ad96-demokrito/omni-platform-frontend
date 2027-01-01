import React from 'react';
import { humanizeEnum } from '../../lib/whatsapp-health';
import type { TemplateButton, WhatsAppTemplate } from '../../types';
import { isCarouselComponent } from '../../utils/carousel-template';
import { languageLabel } from '../../utils/template-rules';
import { TemplateValueList } from '../campaigns/TemplateValueList';
import { WhatsAppTemplateLivePreview } from '../channels/WhatsAppTemplateLivePreview';
import { Modal } from '../common/Modal';
import { QualityBadge } from '../common/QualityBadge';
import type { WhatsAppMessageData } from '../common/WhatsAppMessage';
import { TemplateNotes } from './TemplateNotes';

interface TemplateDetailsModalProps {
  template: WhatsAppTemplate;
  message: WhatsAppMessageData;
  channelName: string;
  badge: React.ReactNode;
  actions: React.ReactNode;
  onClose: () => void;
}

const BUTTON_ACTIONS: Record<string, string> = {
  QUICK_REPLY: 'Sends this text as a reply',
  URL: 'Opens',
  PHONE_NUMBER: 'Calls',
  COPY_CODE: 'Copies',
};

/** What happens when the customer taps a button. */
function describeButton(button: TemplateButton): string {
  const type = (button.type ?? '').toUpperCase();
  const target = { URL: button.url, PHONE_NUMBER: button.phone_number, COPY_CODE: button.code ?? [button.example].flat()[0] }[type];
  const isDynamic = type === 'URL' && button.url?.includes('{{');
  return [BUTTON_ACTIONS[type] ?? humanizeEnum(type), target, isDynamic && '(the end differs per customer)'].filter(Boolean).join(' ');
}

const buttonsOf = (components: WhatsAppTemplate['components'] | undefined): TemplateButton[] =>
  components?.find((component) => component.type?.toUpperCase() === 'BUTTONS')?.buttons ?? [];

/** Everything about one template: the message as the customer sees it, its buttons and its values. */
export const TemplateDetailsModal: React.FC<TemplateDetailsModalProps> = ({
  template,
  message,
  channelName,
  badge,
  actions,
  onClose,
}) => {
  const cards = template.components?.find(isCarouselComponent)?.cards ?? [];
  const buttons = [
    ...buttonsOf(template.components).map((button) => ({ button, card: 0 })),
    ...cards.flatMap((card, i) => buttonsOf(card.components).map((button) => ({ button, card: i + 1 }))),
  ];
  const type = cards.length > 0 ? `Carousel, ${cards.length} cards` : message.headerType && message.headerType !== 'NONE'
    ? `Message with ${message.headerType === 'TEXT' ? 'a title' : `${message.headerType.toLowerCase()} header`}`
    : 'Text message';

  return (
    <Modal isOpen onClose={onClose} title={template.name} description={`${channelName} · WhatsApp template`} maxWidth="4xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <WhatsAppTemplateLivePreview message={message} businessName={channelName} />
        <div className="space-y-5 min-w-0">
          <TemplateNotes template={template} />
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm items-center">
            <Detail label="Status">{badge}</Detail>
            <Detail label="Category">{humanizeEnum(template.category)}</Detail>
            <Detail label="Language">{languageLabel(template.language)}</Detail>
            <Detail label="Type">{type}</Detail>
            {template.quality_score && (
              <Detail label="Quality">
                <QualityBadge rating={template.quality_score} label="Quality" />
              </Detail>
            )}
          </dl>
          {buttons.length > 0 && (
            <section className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-900">Buttons</h4>
              <ul className="rounded-xl border border-gray-200 divide-y divide-gray-100">
                {buttons.map(({ button, card }, index) => (
                  <li key={index} className="px-3 py-2">
                    <p className="text-sm text-gray-900">
                      {button.text || 'Copy offer code'}
                      {card > 0 && <span className="text-xs text-gray-500"> · Card {card}</span>}
                    </p>
                    <p className="text-xs text-gray-500 break-all">{describeButton(button)}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {template.setup && (
            <section className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-900">Values filled in for each customer</h4>
              <TemplateValueList message={template.setup} />
            </section>
          )}
          {actions && <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">{actions}</div>}
        </div>
      </div>
    </Modal>
  );
};

const Detail: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <>
    <dt className="text-gray-500">{label}</dt>
    <dd className="text-gray-900">{children}</dd>
  </>
);
