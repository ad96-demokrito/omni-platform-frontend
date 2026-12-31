import React, { useMemo } from 'react';
import { ExternalLink, Eye, FileText, Image as ImageIcon, Phone, Video } from 'lucide-react';
import { CarouselCardStrip } from '../common/CarouselCardStrip';
import { fillSampleName, getFillableHeader, type TemplateDraft } from '../../utils/template-message';
import { resolveTemplateMessage } from '../../utils/whatsapp-templates';

/** How the filled-in template will look in WhatsApp. */
export const TemplatePreview: React.FC<{ draft: TemplateDraft }> = ({ draft }) => {
  const previewData = useMemo(
    () =>
      resolveTemplateMessage({
        templateName: draft.template.name,
        templateLanguage: draft.template.language,
        templateParams: draft.params,
        headerType: getFillableHeader(draft.template) ?? undefined,
        headerValue: draft.media.headerValue || '',
        knownTemplates: [draft.template],
        carouselCards: draft.carouselCards,
      }),
    [draft]
  );

  return (
    <div className="space-y-2">
      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
        <Eye className="w-3.5 h-3.5 text-primary-600" />
        Live WhatsApp HSM Preview
      </span>

      <div className="p-4 rounded-2xl bg-gradient-to-b from-[#e5ddd5]/60 to-[#d1d7db]/40 border border-gray-300 shadow-inner">
        <div className="max-w-sm mx-auto bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden text-gray-900 text-xs">
          {/* Header Rendering */}
          {previewData.headerType === 'IMAGE' && (
            <div className="bg-slate-100 border-b border-gray-100 flex items-center justify-center min-h-[160px] max-h-[220px] overflow-hidden relative">
              {previewData.headerMediaUrl ? (
                <img
                  src={previewData.headerMediaUrl}
                  alt="Header Media"
                  className="w-full h-auto object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="p-6 text-center text-slate-400 space-y-1">
                  <ImageIcon className="w-8 h-8 mx-auto stroke-1 text-slate-400" />
                  <p className="text-[10px]">Header Image Preview</p>
                </div>
              )}
            </div>
          )}

          {previewData.headerType === 'VIDEO' && (
            <div className="bg-slate-900 text-white p-6 flex flex-col items-center justify-center min-h-[140px] text-center">
              <Video className="w-8 h-8 mb-1 text-emerald-400" />
              <span className="text-[11px] font-semibold">Video Header Attached</span>
              {draft.media.filename && (
                <span className="text-[9px] text-slate-400 font-mono mt-0.5">
                  {draft.media.filename}
                </span>
              )}
            </div>
          )}

          {previewData.headerType === 'DOCUMENT' && (
            <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-rose-100 text-rose-600">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-gray-900 truncate">
                  {draft.media.filename || 'Document Attachment.pdf'}
                </p>
                <p className="text-[9px] text-gray-500">PDF • Document Attachment</p>
              </div>
            </div>
          )}

          {previewData.headerType === 'TEXT' && previewData.headerText && (
            <div className="p-3 pb-1 font-bold text-sm text-gray-900 border-b border-gray-50">
              {fillSampleName(previewData.headerText.replace(/{{\s*\d+\s*}}/, () => draft.media.headerValue || '…'))}
            </div>
          )}

          {/* Body Text */}
          <div className="p-3.5 space-y-2 whitespace-pre-wrap leading-relaxed text-gray-800 text-[11px]">
            {fillSampleName(previewData.bodyText)}
          </div>

          {/* Footer Text */}
          {previewData.footerText && (
            <div className="px-3.5 pb-2 text-[10px] text-gray-400">
              {previewData.footerText}
            </div>
          )}

          {/* Interactive Action Buttons */}
          {previewData.buttons && previewData.buttons.length > 0 && (
            <div className="border-t border-gray-100 divide-y divide-gray-100 bg-gray-50/50">
              {previewData.buttons.map((btn, idx) => (
                <div
                  key={idx}
                  className="py-2 px-3 text-center font-semibold text-[11px] text-emerald-600 hover:bg-emerald-50/50 flex items-center justify-center gap-1.5"
                >
                  {btn.type === 'PHONE_NUMBER' && <Phone className="w-3 h-3" />}
                  {btn.type === 'URL' && <ExternalLink className="w-3 h-3" />}
                  <span>{btn.text}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        {previewData.carouselCards.length > 0 && (
          <CarouselCardStrip cards={previewData.carouselCards} className="mt-2 max-w-sm mx-auto" />
        )}
      </div>
    </div>
  );
};
