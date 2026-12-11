import type { Channel } from '../types';

/** How many trailing characters of a channel id identify a webchat widget in the UI. */
const WEBCHAT_CODE_LENGTH = 4;

interface ChannelLabelInput {
  id?: string | null;
  type?: string | null;
  name?: string | null;
}

/**
 * The name to show for a channel. Webchat widgets get the last characters of their channel id appended, e.g.
 * "Website Live Chat 2 (ad96)", so agents can tell widgets apart (several can share one workspace and names are
 * free text). Other channel types keep their name unchanged.
 */
export function channelLabel({ id, type, name }: ChannelLabelInput): string {
  const baseName = name?.trim() || type || 'Channel';
  if (type !== 'webchat') return baseName;

  const trimmedName = name?.trim() || 'Webchat';
  if (!id) return trimmedName;
  return `${trimmedName} (${id.slice(-WEBCHAT_CODE_LENGTH)})`;
}

/** `channelLabel` for a channel list item, which carries camelCase and snake_case copies of its fields. */
export function channelDisplayLabel(channel: Pick<Channel, 'id' | 'type' | 'displayName' | 'display_name'>): string {
  return channelLabel({
    id: channel.id,
    type: channel.type,
    name: channel.displayName || channel.display_name,
  });
}

interface DefaultableChannel {
  type?: string | null;
  status?: string | null;
}

/** The channel a form should pre-select: the first active WhatsApp channel, otherwise the first active one. */
export function pickDefaultChannel<T extends DefaultableChannel>(channels: T[]): T | undefined {
  const active = channels.filter((channel) => channel.status === 'active');
  return active.find((channel) => channel.type === 'whatsapp') ?? active[0];
}
