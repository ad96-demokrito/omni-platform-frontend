import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

/** A page's script could not be downloaded: a deploy replaced it while the tab was open, or the network failed. */
export class PageLoadError extends Error {
  constructor(readonly reason: unknown) {
    super('Could not load the page');
    this.name = 'PageLoadError';
  }
}

/** Loads a page's code the first time it is opened. Pages are named exports, so the name is given too. */
export function lazyPage<K extends string>(
  load: () => Promise<{ [P in K]: ComponentType }>,
  name: K,
): LazyExoticComponent<ComponentType> {
  return lazy(() =>
    load().then(
      (module) => ({ default: module[name] }),
      (err: unknown) => {
        throw new PageLoadError(err);
      },
    ),
  );
}
