import { RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { conversationsApi } from '../api';
import type { Message } from '../types';
import { MESSAGE_PAGE_SIZE, mayHaveOlder, prependOlder } from '../utils/message-pages';

interface OlderMessagesOptions {
  conversationId: string | null;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  feedRef: RefObject<HTMLDivElement>;
  /** Called before older messages are added: the chat must not jump to the newest one. */
  onBeforeAdd: () => void;
}

/** Loads a chat's earlier messages page by page and keeps what the person is reading in place. */
export function useOlderMessages({ conversationId, messages, setMessages, feedRef, onBeforeAdd }: OlderMessagesOptions) {
  const [hasOlder, setHasOlder] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const isLoadingRef = useRef(false);
  const conversationRef = useRef(conversationId);
  const distanceFromEndRef = useRef<number | null>(null);

  useEffect(() => {
    conversationRef.current = conversationId;
    isLoadingRef.current = false;
    setHasOlder(false);
    setIsLoadingOlder(false);
    setHasFailed(false);
  }, [conversationId]);

  /** Tells from a freshly loaded newest page whether there is more before it. */
  const startFrom = useCallback((newestPage: Message[]) => setHasOlder(mayHaveOlder(newestPage)), []);

  const oldestId = messages[0]?.id;
  const loadOlder = useCallback(async () => {
    if (!conversationId || !oldestId || isLoadingRef.current) return;
    isLoadingRef.current = true;
    setIsLoadingOlder(true);
    setHasFailed(false);
    const isCurrent = () => conversationRef.current === conversationId;
    try {
      const older = await conversationsApi.getMessages(conversationId, { limit: MESSAGE_PAGE_SIZE, before: oldestId });
      if (!isCurrent()) return;
      const feed = feedRef.current;
      if (feed && older.length > 0) distanceFromEndRef.current = feed.scrollHeight - feed.scrollTop;
      onBeforeAdd();
      setMessages((loaded) => prependOlder(loaded, older));
      setHasOlder(mayHaveOlder(older));
    } catch {
      if (isCurrent()) setHasFailed(true);
    } finally {
      if (isCurrent()) {
        isLoadingRef.current = false;
        setIsLoadingOlder(false);
      }
    }
  }, [conversationId, oldestId, feedRef, onBeforeAdd, setMessages]);

  useLayoutEffect(() => {
    const feed = feedRef.current;
    if (!feed || distanceFromEndRef.current === null) return;
    feed.scrollTop = feed.scrollHeight - distanceFromEndRef.current;
    distanceFromEndRef.current = null;
  }, [messages, feedRef]);

  return { hasOlder, isLoadingOlder, hasFailed, loadOlder, startFrom };
}
