import React, { Component, Suspense } from 'react';
import { RefreshCw } from 'lucide-react';
import { PageLoadError } from '../../lib/lazy-page';
import { Button } from './Button';
import { Spinner } from './Tabs';

interface PageLoaderProps {
  /** Changes with the address, so going to another page leaves the reload screen. */
  pageKey: string;
  children: React.ReactNode;
}

/** Shows a spinner while a page's code loads, and a reload screen when it cannot be loaded. */
export class PageLoader extends Component<PageLoaderProps, { error: unknown }> {
  state = { error: null as unknown };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  componentDidUpdate(previous: PageLoaderProps) {
    if (this.state.error && previous.pageKey !== this.props.pageKey) this.setState({ error: null });
  }

  render() {
    const { error } = this.state;
    // Only missing page files are handled here; any other error stays as visible as it was.
    if (error && !(error instanceof PageLoadError)) throw error;
    if (error) {
      return (
        <div role="alert" className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6 text-center">
          <h2 className="text-lg font-bold text-gray-900">This page could not be loaded</h2>
          <p className="text-sm text-gray-500 max-w-sm">
            The app may have been updated since you opened it, or your connection dropped. Reload to continue.
          </p>
          <Button variant="primary" onClick={() => window.location.reload()} icon={<RefreshCw className="w-4 h-4" />}>
            Reload
          </Button>
        </div>
      );
    }
    return (
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center">
            <Spinner size="lg" />
          </div>
        }
      >
        {this.props.children}
      </Suspense>
    );
  }
}
