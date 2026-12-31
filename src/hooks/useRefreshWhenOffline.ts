import { useEffect, useRef } from 'react';

const OFFLINE_POLL_MS = 15_000;

/**
 * Keeps a screen current without live events: polls while the live connection is down, and refreshes once when it
 * comes (back) up, because events sent in between are lost. `refresh` must be stable (useCallback); it is told
 * whether its result is still wanted.
 */
export function useRefreshWhenOffline(isConnected: boolean, refresh: (isCurrent: () => boolean) => Promise<void>) {
  const missedEventsRef = useRef(true);

  useEffect(() => {
    let isActive = true;
    const run = () => void refresh(() => isActive);
    let poll: ReturnType<typeof setInterval> | undefined;

    if (!isConnected) {
      missedEventsRef.current = true;
      poll = setInterval(run, OFFLINE_POLL_MS);
    } else if (missedEventsRef.current) {
      missedEventsRef.current = false;
      run();
    }

    return () => {
      isActive = false;
      if (poll) clearInterval(poll);
    };
  }, [isConnected, refresh]);
}
