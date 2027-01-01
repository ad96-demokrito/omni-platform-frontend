import type { StepFile, StepFiles, StepFileType } from '../utils/template-step-media';
import { useMediaLinks } from './useMediaLinks';

export interface ShownFile {
  type: StepFileType;
  url?: string;
  /** `url` is the template's example, because no file is chosen or it differs per contact. */
  isSample: boolean;
  label?: string;
}

/** Adds to each file of a template step the link to show it with. */
export function useStepFiles({ header, cards }: StepFiles): { header: ShownFile | null; cards: ShownFile[] } {
  const linkOf = useMediaLinks([header, ...cards].map((file) => file?.storageKey));
  const show = ({ type, storageKey, link, sample, label }: StepFile): ShownFile => {
    const isChosen = Boolean(storageKey || link);
    return { type, url: linkOf(storageKey) ?? link ?? (isChosen ? undefined : sample), isSample: !isChosen && !!sample, label };
  };
  return { header: header && show(header), cards: cards.map(show) };
}
