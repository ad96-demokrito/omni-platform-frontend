import { useEffect, useReducer } from 'react';
import { mediaApi } from '../api';

/** The server signs links for about a day. */
const LINK_LIFETIME_MS = 20 * 60 * 60 * 1000;

const links = new Map<string, { url: string; loadedAt: number }>();
const loading = new Map<string, Promise<void>>();

function currentLink(key: string | undefined): string | undefined {
  const link = key ? links.get(key) : undefined;
  return link && Date.now() - link.loadedAt < LINK_LIFETIME_MS ? link.url : undefined;
}

function loadLink(key: string): Promise<void> {
  const running = loading.get(key);
  if (running) return running;
  const request = mediaApi
    .getDownloadUrl(key)
    .then(({ fileUrl }) => {
      if (fileUrl) links.set(key, { url: fileUrl, loadedAt: Date.now() });
    })
    // Only a preview: without a link the saved one or a placeholder is shown, and the next view tries again.
    .catch(() => undefined)
    .finally(() => loading.delete(key));
  loading.set(key, request);
  return request;
}

/**
 * Links to uploaded files, by storage key. The link saved with a flow step or campaign stops working after some days,
 * so a preview must ask for a new one.
 */
export function useMediaLinks(keys: Array<string | undefined>): (key: string | undefined) => string | undefined {
  const [, showLinks] = useReducer((count: number) => count + 1, 0);
  const wanted = Array.from(new Set(keys.filter(Boolean))).sort().join('\n');

  useEffect(() => {
    const missing = wanted.split('\n').filter((key) => key && !currentLink(key));
    if (missing.length === 0) return;
    let isActive = true;
    Promise.all(missing.map(loadLink)).then(() => isActive && showLinks());
    return () => {
      isActive = false;
    };
  }, [wanted]);

  return currentLink;
}
