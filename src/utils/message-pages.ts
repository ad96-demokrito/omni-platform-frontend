import type { Message } from '../types';

/** Messages loaded at a time in an open chat. */
export const MESSAGE_PAGE_SIZE = 50;

const isSame = (a: Message, b: Message): boolean => !!a.id && a.id === b.id;

/** A full page means that there may be older messages. */
export const mayHaveOlder = (page: Message[]): boolean => page.length >= MESSAGE_PAGE_SIZE;

/** Adds a page of older messages before the loaded ones. */
export const prependOlder = (loaded: Message[], older: Message[]): Message[] => [
  ...older.filter((message) => !loaded.some((known) => isSame(known, message))),
  ...loaded,
];

/**
 * Brings the loaded messages up to date with the newest page and keeps the older ones before it. `null` when the page
 * does not connect to them: so much is new that the messages in between are missing.
 */
export function mergeNewestPage(loaded: Message[], newest: Message[]): Message[] | null {
  if (newest.length === 0) return newest;
  const start = loaded.findIndex((message) => isSame(message, newest[0]));
  if (start >= 0) return [...loaded.slice(0, start), ...newest];
  return mayHaveOlder(newest) ? null : newest;
}
