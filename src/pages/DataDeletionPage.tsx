import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldAlert, Search, AlertCircle, HelpCircle } from 'lucide-react';
import { PublicLegalLayout } from '../components/layout/PublicLegalLayout';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LEGAL_CONTACT, LEGAL_LAST_UPDATED } from '../lib/legal';

interface DeletionStatus {
  confirmationCode: string;
  status: 'pending' | 'completed' | 'failed';
  kind: 'data_deletion' | 'deauthorize';
  channelsAffected: number;
  requestedAt: string;
  completedAt: string | null;
}

const STATUS_ENDPOINT = '/webhooks/meta/data-deletion/status';

const REMOVAL_STEPS: { title: string; body: React.ReactNode }[] = [
  {
    title: 'Navigate to Facebook Settings',
    body: (
      <>
        Log into your Facebook account, click your profile icon in the top right, and go to{' '}
        <strong>Settings & Privacy &gt; Settings</strong>.
      </>
    ),
  },
  {
    title: 'Open Apps and Websites',
    body: (
      <>
        In the left navigation menu, click <strong>Apps and Websites</strong> to view all connected integrations.
      </>
    ),
  },
  {
    title: 'Locate the app',
    body: (
      <>
        Find <strong>Demokrito omni-platform</strong> in the active apps list.
      </>
    ),
  },
  {
    title: 'Click Remove',
    body: (
      <>
        Click <strong>Remove</strong> and confirm. Facebook then sends our server a signed deletion request, which we
        verify and process automatically.
      </>
    ),
  },
];

export const DataDeletionPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get('code') ?? '';

  const [searchCode, setSearchCode] = useState(initialCode);
  const [result, setResult] = useState<DeletionStatus | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const lookup = useCallback(async (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    setIsSearching(true);
    setSearchError(null);
    setResult(null);
    try {
      const response = await fetch(`${STATUS_ENDPOINT}?code=${encodeURIComponent(code)}`);
      if (response.status === 404) {
        setSearchError('No data deletion request was found for this confirmation code.');
        return;
      }
      if (!response.ok) {
        setSearchError('We could not check the status right now. Please try again shortly.');
        return;
      }
      setResult((await response.json()) as DeletionStatus);
    } catch {
      setSearchError('We could not reach the server. Please check your connection and try again.');
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Meta sends users to /data-deletion?code=... after a removal, so check it straight away.
  useEffect(() => {
    if (initialCode) void lookup(initialCode);
  }, [initialCode, lookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void lookup(searchCode);
  };

  return (
    <PublicLegalLayout
      title="User Data Deletion Instructions"
      subtitle="How to remove the app's access to your Meta account and have the data we hold about your connection deleted."
      lastUpdated={LEGAL_LAST_UPDATED}
      badge="Meta User Data Deletion"
    >
      <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">What we store about your Meta connection</p>
          <p className="leading-relaxed">
            When a business connects WhatsApp through Meta Embedded Signup we store the access token Meta issues, the
            IDs of the WhatsApp Business Account and phone number, and the ID of the Facebook user who authorized the
            connection. Removing the app deletes the token and that user ID and disables the channel.
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">1</span>
          How to remove the app from your Facebook / Meta account
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {REMOVAL_STEPS.map((step, index) => (
            <div key={step.title} className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
              <div className="flex items-center gap-2 font-bold text-xs text-slate-900">
                <span className="w-5 h-5 rounded-full bg-primary-600 text-white flex items-center justify-center text-[10px]">
                  {index + 1}
                </span>
                {step.title}
              </div>
              <p className="text-xs text-slate-600">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 pt-4 border-t border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">2</span>
          What happens when you remove the app
        </h2>
        <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-slate-600 pl-2">
          <li>Meta sends a signed deletion request to our server, which we verify before acting on it.</li>
          <li>The WhatsApp channels you connected are disabled and their stored access token and Meta user ID are erased.</li>
          <li>You receive a confirmation code, which you can check below.</li>
          <li>
            Customer conversations belong to the business workspace, not to the Facebook user. The workspace owner can
            erase individual contacts from the app, or you can ask us to erase the whole workspace at{' '}
            <a href={`mailto:${LEGAL_CONTACT.privacyEmail}`} className="text-primary-600 hover:underline font-semibold">
              {LEGAL_CONTACT.privacyEmail}
            </a>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-4 pt-4 border-t border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">3</span>
          Check a deletion request
        </h2>
        <form onSubmit={handleSubmit} className="flex gap-2 max-w-lg">
          <label htmlFor="deletion-code" className="sr-only">
            Confirmation code
          </label>
          <input
            id="deletion-code"
            type="text"
            placeholder="DEL-OMNI-0123456789ABCDEF"
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-primary-500 outline-hidden font-mono uppercase bg-white"
          />
          <Button type="submit" variant="outline" size="md" isLoading={isSearching} icon={<Search className="w-3.5 h-3.5" />}>
            Check Status
          </Button>
        </form>

        {searchError && (
          <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{searchError}</span>
          </div>
        )}

        {result && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 max-w-lg">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-900">{result.confirmationCode}</span>
              <Badge
                variant={result.status === 'completed' ? 'success' : result.status === 'failed' ? 'danger' : 'warning'}
                size="sm"
                className="uppercase text-[10px]"
              >
                {result.status}
              </Badge>
            </div>
            <div className="space-y-1.5 text-xs text-slate-600">
              <p>
                <strong>Type:</strong> {result.kind === 'data_deletion' ? 'Data deletion' : 'App removed (deauthorized)'}
              </p>
              <p>
                <strong>Channels disabled:</strong> {result.channelsAffected}
              </p>
              <p>
                <strong>Requested:</strong> {new Date(result.requestedAt).toLocaleString()}
              </p>
              {result.completedAt && (
                <p>
                  <strong>Completed:</strong> {new Date(result.completedAt).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="space-y-2 pt-4 border-t border-slate-100">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-primary-600" />
          Need help?
        </h4>
        <p className="text-xs text-slate-600">
          Contact our data protection team at{' '}
          <a href={`mailto:${LEGAL_CONTACT.privacyEmail}`} className="text-primary-600 hover:underline font-semibold">
            {LEGAL_CONTACT.privacyEmail}
          </a>
          .
        </p>
      </section>
    </PublicLegalLayout>
  );
};
