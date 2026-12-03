import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldAlert, Search, AlertCircle, HelpCircle } from 'lucide-react';
import { PublicLegalLayout } from '../components/layout/PublicLegalLayout';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LEGAL_CONTACT, LEGAL_LAST_UPDATED } from '../lib/legal';

type DeletionRequestStatus = 'pending' | 'completed' | 'failed';
type DeletionRequestKind = 'data_deletion' | 'deauthorize';

interface DeletionStatus {
  confirmationCode: string;
  status: DeletionRequestStatus;
  kind: DeletionRequestKind;
  channelsAffected: number;
  requestedAt: string;
  completedAt: string | null;
}

const STATUS_ENDPOINT = '/webhooks/meta/data-deletion/status';

// Same format the backend issues (see meta-callbacks.service.ts): "DEL-OMNI-" + 16 hex characters.
const CONFIRMATION_CODE_FORMAT = /^DEL-OMNI-[0-9A-F]{16}$/;

const VALID_STATUSES: readonly DeletionRequestStatus[] = ['pending', 'completed', 'failed'];
const VALID_KINDS: readonly DeletionRequestKind[] = ['data_deletion', 'deauthorize'];

const isValidTimestamp = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(new Date(value).getTime());

/** The network response is untrusted: only render it if every field has the expected shape. */
function parseDeletionStatus(data: unknown, requestedCode: string): DeletionStatus | null {
  if (typeof data !== 'object' || data === null) return null;
  const record = data as Record<string, unknown>;

  if (record.confirmationCode !== requestedCode) return null;
  if (!VALID_STATUSES.includes(record.status as DeletionRequestStatus)) return null;
  if (!VALID_KINDS.includes(record.kind as DeletionRequestKind)) return null;
  if (
    typeof record.channelsAffected !== 'number' ||
    !Number.isInteger(record.channelsAffected) ||
    record.channelsAffected < 0
  ) {
    return null;
  }
  if (!isValidTimestamp(record.requestedAt)) return null;
  if (record.completedAt !== null && !isValidTimestamp(record.completedAt)) return null;

  return {
    confirmationCode: record.confirmationCode as string,
    status: record.status as DeletionRequestStatus,
    kind: record.kind as DeletionRequestKind,
    channelsAffected: record.channelsAffected,
    requestedAt: record.requestedAt as string,
    completedAt: record.completedAt as string | null,
  };
}

const formatTimestamp = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, { timeZoneName: 'short' });

const REMOVAL_STEPS: { title: string; body: React.ReactNode }[] = [
  {
    title: 'Open your Facebook / Meta settings',
    body: (
      <>
        Log into the Facebook account that authorized the connection, click your profile icon, and go to{' '}
        <strong>Settings & Privacy &gt; Settings</strong>.
      </>
    ),
  },
  {
    title: 'Find the connected integration',
    body: (
      <>
        For a business connection created through WhatsApp Embedded Signup, look under{' '}
        <strong>Business Integrations</strong> (or the equivalent business-integration controls Meta shows for your
        account). If Meta lists the connection under <strong>Apps and Websites</strong>, you can review or remove it
        there instead.
      </>
    ),
  },
  {
    title: 'Locate the app',
    body: (
      <>
        Select the app named <strong>Demokrito omni-platform</strong>. Labels and menu locations can vary as Meta
        updates its interface.
      </>
    ),
  },
  {
    title: 'Remove the integration',
    body: (
      <>
        Click <strong>Remove</strong> and follow Meta&apos;s confirmation steps. Meta may notify our server that the
        integration was removed (a deauthorization). Meta may also give you the option to separately request deletion
        of information the app received from Meta.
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

  // Tracks the lookup currently in flight so a slow, older response can never overwrite a newer one.
  const controllerRef = useRef<AbortController | null>(null);

  const lookup = useCallback(async (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const isCurrent = () => controllerRef.current === controller && !controller.signal.aborted;

    setSearchError(null);
    setResult(null);

    if (!CONFIRMATION_CODE_FORMAT.test(code)) {
      setIsSearching(false);
      setSearchError(
        'That does not look like a valid confirmation code. Codes start with DEL-OMNI- followed by 16 characters (0-9 and A-F).'
      );
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(`${STATUS_ENDPOINT}?code=${encodeURIComponent(code)}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!isCurrent()) return;
      if (response.status === 404) {
        setSearchError('No data deletion request was found for this confirmation code.');
        return;
      }
      if (!response.ok) {
        setSearchError('We could not check the status right now. Please try again shortly.');
        return;
      }
      const parsed = parseDeletionStatus(await response.json(), code);
      if (!isCurrent()) return;
      if (!parsed) {
        setSearchError('We received an unexpected response while checking the status. Please try again shortly.');
        return;
      }
      setResult(parsed);
    } catch {
      if (!isCurrent()) return;
      setSearchError('We could not reach the server. Please check your connection and try again.');
    } finally {
      if (isCurrent()) setIsSearching(false);
    }
  }, []);

  // Cancel any in-flight lookup when the page unmounts.
  useEffect(() => () => controllerRef.current?.abort(), []);

  // When Meta provides a status URL for a data deletion request, it opens /data-deletion?code=..., so check it straight away.
  useEffect(() => {
    if (initialCode) void lookup(initialCode);
  }, [initialCode, lookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSearching) return;
    void lookup(searchCode);
  };

  return (
    <PublicLegalLayout
      title="User Data Deletion Instructions"
      subtitle="How to revoke the app's access to your Meta account, how requests to delete information we received from Meta are handled, and how to check the status of a request. Removing an integration, deleting Meta-derived information, and deleting a workspace are separate actions."
      lastUpdated={LEGAL_LAST_UPDATED}
      badge="Meta User Data Deletion"
    >
      <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">What we store about your Meta connection</p>
          <p className="leading-relaxed">
            When a business connects WhatsApp through Meta Embedded Signup, we receive and store the access credentials
            Meta issues, the IDs of the WhatsApp Business Account and phone number, and the ID of the Facebook user who
            authorized the connection (where Meta provides it). We use this information to provide and secure the integration, and handle it in
            line with our Privacy Policy and applicable Meta terms.
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Three different actions</h2>
        <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-slate-600 pl-2">
          <li>
            <strong>Remove / revoke Meta app access:</strong> stops the app&apos;s access to your Meta account or
            business integration (section 1 below).
          </li>
          <li>
            <strong>Delete information we received from Meta:</strong> a Meta data deletion request, or a request to our
            privacy team (sections 2 and 3 below).
          </li>
          <li>
            <strong>Delete a Client workspace or contact records:</strong> done by the workspace&apos;s authorized
            administrator or through our privacy team (section 2 below).
          </li>
        </ul>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          These are not interchangeable. Removing a Meta integration does not by itself delete a Client&apos;s
          workspace, contacts or messages.
        </p>
      </section>

      <section className="space-y-4 pt-4 border-t border-slate-100">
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
          What happens next
        </h2>
        <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-600 pl-2">
          <li>
            <strong>When you revoke access (deauthorization):</strong> where Meta notifies our server, we verify the
            request&apos;s signature, disable the WhatsApp channels connected by that Meta user, and replace their
            stored access credentials. Revoking access does not, by itself, mean that messages, contacts or other
            workspace data have been deleted.
          </li>
          <li>
            <strong>When you request data deletion:</strong> a Meta data deletion request is handled separately from
            deauthorization. Where Meta sends us such a request, we verify its signature, disable the affected channels,
            replace their stored credentials and remove the stored Meta user ID. We then record the request and give
            Meta a confirmation code and a status link, which you can use below.
          </li>
          <li>
            <strong>What this does not do:</strong> our process concerns data held by Omni Platform. It does not delete
            your WhatsApp Business Account, phone number or Meta Business assets in Meta&apos;s systems, and it does not
            by itself delete a Client&apos;s workspace, contacts, messages or backups.
          </li>
          <li>
            <strong>Client workspace data:</strong> messages and contact records in a Client&apos;s workspace are
            generally processed to provide services to that Client, who is generally responsible for deciding why and how
            that data is used. These records may contain personal data about individuals. A request about them may need
            to be handled by the Client, with Omni assisting where it acts on the Client&apos;s behalf. A workspace
            owner can erase an individual contact&apos;s data from within the app (where the data-privacy tools are
            included in the workspace&apos;s plan), and a Client who wants the whole workspace deleted can contact{' '}
            <a href={`mailto:${LEGAL_CONTACT.privacyEmail}`} className="text-primary-600 hover:underline font-semibold">
              {LEGAL_CONTACT.privacyEmail}
            </a>
            . Requests are subject to verification of identity and authority, applicable law and lawful retention
            requirements.
          </li>
          <li>
            <strong>No confirmation code?</strong> Typing a code or removing the app here does not submit a new request.
            If you do not have a confirmation code and want to make a privacy or deletion request, email us at the
            address below.
          </li>
        </ul>
      </section>

      <section className="space-y-4 pt-4 border-t border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">3</span>
          Check a deletion request
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Enter the confirmation code issued for your request. This page shows the status recorded by our request
          system. A status of &ldquo;completed&rdquo; applies only to the scope recorded for that request (the
          Meta-connected channels and credentials described above). It does not mean that Meta has deleted your
          WhatsApp Business Account or that all workspace data has been deleted.
        </p>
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
            autoComplete="off"
            spellCheck={false}
            className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-primary-500 outline-hidden font-mono uppercase bg-white"
          />
          <Button type="submit" variant="outline" size="md" isLoading={isSearching} icon={<Search className="w-3.5 h-3.5" />}>
            Check Status
          </Button>
        </form>
        <p className="text-[11px] text-slate-500">The code shown above is an example format only.</p>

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
                <strong>Channels affected:</strong> {result.channelsAffected}
              </p>
              <p>
                <strong>Requested:</strong> {formatTimestamp(result.requestedAt)}
              </p>
              {result.completedAt && (
                <p>
                  <strong>Completed:</strong> {formatTimestamp(result.completedAt)}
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
          Contact our privacy team at{' '}
          <a href={`mailto:${LEGAL_CONTACT.privacyEmail}`} className="text-primary-600 hover:underline font-semibold">
            {LEGAL_CONTACT.privacyEmail}
          </a>
          .
        </p>
      </section>
    </PublicLegalLayout>
  );
};
