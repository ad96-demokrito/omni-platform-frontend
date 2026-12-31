import type { CampaignSendResult, DripStep } from '../types';

/** Toast text after launching a campaign. Messages go out in the background, so there is no final count yet. */
export function describeCampaignLaunch(result: CampaignSendResult): string {
  if (result.started) return `Drip started for ${result.scheduled ?? 0} recipients`;
  const count = result.queued ?? 0;
  return `Campaign started. Sending to ${count} ${count === 1 ? 'recipient' : 'recipients'} in the background.`;
}
/** One line saying what a drip step sends. */
export const describeDripStep = (step: DripStep): string =>
  step.template ? `Template: ${step.template.name} (${step.template.language || 'en'})` : `"${step.text ?? ''}"`;
