/**
 * Where the login is kept. "Remember me" puts it in localStorage, which survives closing the browser. Otherwise it is in
 * sessionStorage, which belongs to one tab, so open tabs hand it to a new one: a link opened in a new tab, or coming
 * back from the payment page, does not ask for the password again.
 */
const KEY = 'auth_token';
const CHANNEL = 'omni-auth';
/** How long a new tab waits for an answer. Tabs of one browser answer within a few milliseconds. */
const ANSWER_TIMEOUT_MS = 250;

type Message =
  | { type: 'token-request' }
  | { type: 'token-answer'; token: string }
  | { type: 'signed-out'; token: string };

// Missing only in browsers from before 2022; each tab then keeps its own login.
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(CHANNEL);
const post = (message: Message) => channel?.postMessage(message);

export const readToken = (): string | null => sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY);

export function saveToken(token: string, remember: boolean): void {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
}

export function clearToken(): void {
  sessionStorage.removeItem(KEY);
  localStorage.removeItem(KEY);
}

/** Asks the other open tabs for a login that is not remembered, and keeps it in this tab. */
export function requestTokenFromOtherTabs(): Promise<string | null> {
  if (!channel) return Promise.resolve(null);
  return new Promise((resolve) => {
    const finish = (token: string | null) => {
      clearTimeout(timer);
      channel.removeEventListener('message', onMessage);
      resolve(token);
    };
    const onMessage = ({ data }: MessageEvent<Message>) => {
      if (data.type !== 'token-answer') return;
      sessionStorage.setItem(KEY, data.token);
      finish(data.token);
    };
    const timer = setTimeout(() => finish(null), ANSWER_TIMEOUT_MS);
    channel.addEventListener('message', onMessage);
    post({ type: 'token-request' });
  });
}

/** Tells the other tabs with the same login to sign out; otherwise they would hand it back to this tab. */
export const announceSignOut = (token: string): void => post({ type: 'signed-out', token });

/** Answers new tabs, and calls `onSignedOut` when another tab signs out of this tab's login. Returns the clean-up. */
export function listenToOtherTabs(getToken: () => string | null, onSignedOut: () => void): () => void {
  if (!channel) return () => {};
  const onMessage = ({ data }: MessageEvent<Message>) => {
    if (data.type === 'token-request') {
      const token = sessionStorage.getItem(KEY);
      if (token) post({ type: 'token-answer', token });
    }
    if (data.type === 'signed-out' && data.token === getToken()) onSignedOut();
  };
  channel.addEventListener('message', onMessage);
  return () => channel.removeEventListener('message', onMessage);
}
