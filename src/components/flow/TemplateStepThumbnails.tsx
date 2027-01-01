import React, { useContext, useMemo, useState } from 'react';
import { FileText, Image as ImageIcon, Play } from 'lucide-react';
import { useStepFiles, type ShownFile } from '../../hooks/useStepFiles';
import { cn } from '../../lib/utils';
import type { TemplateNode } from '../../types';
import { getNodeFiles } from '../../utils/template-step-media';
import { findTemplate } from '../../utils/whatsapp-templates';
import { FlowTemplatesContext } from './FlowTemplatesContext';

const MAX_SHOWN_CARDS = 4;
const ICONS = { IMAGE: ImageIcon, VIDEO: Play, DOCUMENT: FileText };

const Thumbnail: React.FC<{ file: ShownFile; alt: string; className: string }> = ({ file, alt, className }) => {
  const [hasFailed, setHasFailed] = useState(false);
  const { type, url } = file;
  const Icon = ICONS[type];
  const mediaClass = 'w-full h-full object-cover';
  const onError = () => setHasFailed(true);
  const showsFile = url && !hasFailed && type !== 'DOCUMENT';
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn('relative overflow-hidden rounded-lg bg-gray-100 flex items-center justify-center text-gray-400', className)}
    >
      {showsFile && type === 'IMAGE' && <img src={url} alt="" loading="lazy" draggable={false} onError={onError} className={mediaClass} />}
      {showsFile && type === 'VIDEO' && <video src={url} muted playsInline preload="metadata" onError={onError} className={mediaClass} />}
      {!showsFile && <Icon className="w-5 h-5" />}
      {showsFile && type === 'VIDEO' && (
        <Play className="absolute inset-0 m-auto w-6 h-6 p-1.5 rounded-full bg-black/50 text-white" />
      )}
      {showsFile && file.isSample && (
        <span className="absolute bottom-0.5 left-0.5 px-1 rounded bg-black/60 text-[8px] font-medium text-white">Sample</span>
      )}
    </div>
  );
};

/** On the canvas: the picture, video or document of a template step, or those of its carousel cards. */
export const TemplateStepThumbnails: React.FC<{ node: TemplateNode }> = ({ node }) => {
  const templates = useContext(FlowTemplatesContext);
  const files = useMemo(
    () => getNodeFiles(node, findTemplate(templates, node.templateName, node.language)),
    [node, templates]
  );
  const { header, cards } = useStepFiles(files);
  const hiddenCards = cards.length - MAX_SHOWN_CARDS;

  return (
    <>
      {header && (
        <div>
          <Thumbnail key={header.url} file={header} alt={`Header ${header.type.toLowerCase()}`} className="w-full h-20" />
          {header.label && <p className="mt-0.5 text-[9px] text-gray-500 truncate">{header.label}</p>}
        </div>
      )}
      {cards.length > 0 && (
        <div className="flex items-center gap-1">
          {cards.slice(0, MAX_SHOWN_CARDS).map((card, i) => (
            <Thumbnail key={`${i}-${card.url}`} file={card} alt={`Card ${i + 1} ${card.type.toLowerCase()}`} className="w-[54px] h-[54px] shrink-0" />
          ))}
          {hiddenCards > 0 && <span className="text-[10px] font-semibold text-gray-500">+{hiddenCards}</span>}
        </div>
      )}
    </>
  );
};
