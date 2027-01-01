import React, { useState } from 'react';
import { Copy, CornerUpLeft, ExternalLink, FileText, Image as ImageIcon, List, MapPin, Phone, Play } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { CarouselPreviewCard } from '../../utils/carousel-template';
import { CarouselCardStrip } from './CarouselCardStrip';
import { WhatsAppText } from './WhatsAppText';

/** A message with its values filled in. */
export interface WhatsAppMessageData {
  /** NONE, TEXT, IMAGE, VIDEO, DOCUMENT or LOCATION. */
  headerType?: string;
  headerText?: string;
  headerMediaUrl?: string;
  headerFilename?: string;
  bodyText: string;
  footerText?: string;
  buttons: { type: string; text?: string }[];
  carouselCards?: CarouselPreviewCard[];
}

interface WhatsAppMessageProps {
  message: WhatsAppMessageData;
  /** Only a picture of the message: nothing in it can be clicked or focused. */
  isStatic?: boolean;
  className?: string;
}

/** WhatsApp shows at most three buttons; with more it shows two and a list of all. */
const MAX_SHOWN_BUTTONS = 3;
const SHOWN_BEFORE_LIST = 2;
const BUTTON_ICONS: Record<string, React.ElementType> = {
  URL: ExternalLink,
  PHONE_NUMBER: Phone,
  COPY_CODE: Copy,
  QUICK_REPLY: CornerUpLeft,
};
const BUTTON_CLASS = 'w-full px-3 py-2 flex items-center justify-center gap-1.5 text-[13px] font-medium text-[#027eb5]';

/** One message as the customer sees it in WhatsApp: file or title, text, footer, buttons and cards. */
export const WhatsAppMessage: React.FC<WhatsAppMessageProps> = ({ message, isStatic = false, className }) => {
  const [showsAll, setShowsAll] = useState(false);
  const { headerType, headerText, bodyText, footerText, buttons, carouselCards = [] } = message;
  const hasMore = buttons.length > MAX_SHOWN_BUTTONS;
  const shownButtons = hasMore && !showsAll ? buttons.slice(0, SHOWN_BEFORE_LIST) : buttons;

  return (
    <div className={cn('max-w-[330px] text-gray-900', className)}>
      <div className="rounded-lg rounded-tl-none bg-white shadow-sm overflow-hidden">
        <HeaderMedia key={message.headerMediaUrl} message={message} isStatic={isStatic} />
        <div className="px-2.5 pt-2 pb-1.5 text-[13px] leading-[19px] whitespace-pre-wrap break-words">
          {headerType === 'TEXT' && headerText && (
            <p className="mb-1 font-bold text-sm">
              <WhatsAppText text={headerText} />
            </p>
          )}
          {bodyText ? <WhatsAppText text={bodyText} /> : <span className="italic text-gray-400">No text yet</span>}
          {footerText && <p className="mt-1 text-xs text-gray-500">{footerText}</p>}
          <p className="text-right text-[10px] leading-3 text-gray-400">10:30</p>
        </div>
        {buttons.length > 0 && (
          <div className="border-t border-gray-100 divide-y divide-gray-100">
            {shownButtons.map((button, index) => {
              const Icon = BUTTON_ICONS[button.type];
              // WhatsApp writes this label itself, in the phone's language
              const text = button.type === 'COPY_CODE' ? 'Copy offer code' : button.text;
              return (
                <div key={index} className={BUTTON_CLASS}>
                  {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
                  <span className="truncate">{text || 'Button'}</span>
                </div>
              );
            })}
            {hasMore &&
              !showsAll &&
              (isStatic ? (
                <div className={BUTTON_CLASS}>
                  <List className="w-3.5 h-3.5" /> See all options
                </div>
              ) : (
                <button type="button" onClick={() => setShowsAll(true)} className={cn(BUTTON_CLASS, 'hover:bg-gray-50')}>
                  <List className="w-3.5 h-3.5" /> See all options
                </button>
              ))}
          </div>
        )}
      </div>
      {carouselCards.length > 0 && (
        <CarouselCardStrip cards={carouselCards} className={cn('mt-1.5', isStatic && 'overflow-hidden pb-0')} />
      )}
    </div>
  );
};

type HeaderMediaData = Pick<WhatsAppMessageData, 'headerType' | 'headerMediaUrl' | 'headerFilename'>;

/** The picture, video or document at the top of a message; a placeholder when it cannot be shown. */
export const HeaderMedia: React.FC<{ message: HeaderMediaData; isStatic?: boolean }> = ({ message, isStatic = false }) => {
  const [hasFailed, setHasFailed] = useState(false);
  const { headerType, headerMediaUrl = '', headerFilename } = message;
  // Meta sometimes returns an upload handle, which is not a link
  const url = !hasFailed && /^(https?:|blob:|\/)/.test(headerMediaUrl) ? headerMediaUrl : null;
  const onError = () => setHasFailed(true);

  if (headerType === 'IMAGE' && url) {
    return <img src={url} alt="" loading="lazy" onError={onError} className="w-full max-h-56 object-cover" />;
  }
  if (headerType === 'VIDEO' && url) {
    return (
      <div className="relative">
        <video src={url} controls={!isStatic} playsInline preload="metadata" onError={onError} className="w-full max-h-56 bg-black" />
        {isStatic && <Play className="absolute inset-0 m-auto w-9 h-9 p-2 rounded-full bg-black/50 text-white" />}
      </div>
    );
  }
  if (headerType === 'DOCUMENT') {
    return (
      <div className="m-1 mb-0 p-2.5 flex items-center gap-2.5 rounded-md bg-gray-100">
        <FileText className="w-6 h-6 shrink-0 text-rose-500" />
        <span className="min-w-0 truncate text-[13px]">{headerFilename || 'Document.pdf'}</span>
      </div>
    );
  }
  const Placeholder = { IMAGE: ImageIcon, VIDEO: Play, LOCATION: MapPin }[headerType ?? ''];
  return Placeholder ? (
    <div className="h-36 flex flex-col items-center justify-center gap-1 bg-gray-200 text-gray-500">
      <Placeholder className="w-7 h-7" />
      <span className="text-[11px] capitalize">{headerType?.toLowerCase()}</span>
    </div>
  ) : null;
};
