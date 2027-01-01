import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FileText, Plus, Search, Trash2 } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { channelsApi, templateDraftsApi } from '../api';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Spinner, Tabs } from '../components/common/Tabs';
import { TemplateListItem } from '../components/templates/TemplateListItem';
import { useAuth } from '../context/AuthContext';
import { useDialog } from '../context/DialogContext';
import { useToast } from '../context/ToastContext';
import { useRealtimeEvent } from '../hooks/useWebSocket';
import { formatRelativeTime } from '../lib/utils';
import type { Channel, RealtimeMessageEvent, TemplateDraftSummary, WhatsAppHealthAlert, WhatsAppTemplate } from '../types';
import { channelDisplayLabel, pickDefaultChannel } from '../utils/channel-label';
import { templateKey } from '../utils/template-message';

type TabId = 'drafts' | 'review' | 'approved' | 'rejected';

const TABS: { id: TabId; label: string; empty: string }[] = [
  { id: 'drafts', label: 'Drafts', empty: 'No drafts. A new template starts here and is sent to Meta only when you say so.' },
  { id: 'review', label: 'In review', empty: 'No templates are waiting for Meta.' },
  { id: 'approved', label: 'Approved', empty: 'No approved templates yet.' },
  { id: 'rejected', label: 'Rejected or paused', empty: 'No rejected, paused or disabled templates.' },
];
const IN_REVIEW = ['PENDING', 'IN_APPEAL'];

const tabOf = (template: WhatsAppTemplate): TabId => {
  const status = (template.status ?? '').toUpperCase();
  if (status === 'APPROVED') return 'approved';
  return IN_REVIEW.includes(status) ? 'review' : 'rejected';
};

const messageOf = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

/** Drafts and templates of one WhatsApp channel: `?channel=&tab=`. */
export const TemplatesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const canManage = user?.role === 'owner' || user?.role === 'admin';

  const [channels, setChannels] = useState<Channel[] | null>(null);
  const [drafts, setDrafts] = useState<TemplateDraftSummary[]>([]);
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [draftsError, setDraftsError] = useState<string | null>(null);
  const [templatesError, setTemplatesError] = useState<string | null>(null);
  const [channelsError, setChannelsError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const wanted = searchParams.get('channel');
  const channelId = channels?.some((channel) => channel.id === wanted) ? wanted! : (channels && pickDefaultChannel(channels)?.id) ?? '';
  const activeTab = TABS.find((tab) => tab.id === searchParams.get('tab')) ?? TABS[0];
  const showTab = (tab: string) => setSearchParams({ channel: channelId, tab }, { replace: true });

  useEffect(() => {
    channelsApi
      .list()
      .then((all) => setChannels(all.filter((channel) => channel.type === 'whatsapp' && channel.status === 'active')))
      .catch((err) => setChannelsError(messageOf(err, 'Could not load the channels')));
  }, []);

  const requestId = useRef(0);
  const load = useCallback(async () => {
    if (!channelId) return;
    const request = ++requestId.current;
    // Drafts are ours, so they also show when WhatsApp cannot be reached.
    const [draftResult, templateResult] = await Promise.allSettled([
      templateDraftsApi.list(channelId),
      channelsApi.getTemplates(channelId),
    ]);
    if (request !== requestId.current) return; // another channel was chosen meanwhile
    if (draftResult.status === 'fulfilled') setDrafts(draftResult.value);
    if (templateResult.status === 'fulfilled') setTemplates(templateResult.value);
    setDraftsError(draftResult.status === 'rejected' ? messageOf(draftResult.reason, 'Could not load the drafts') : null);
    setTemplatesError(
      templateResult.status === 'rejected' ? messageOf(templateResult.reason, 'Could not load the templates') : null
    );
    setIsLoading(false);
  }, [channelId]);

  useEffect(() => {
    setDrafts([]);
    setTemplates([]);
    setIsLoading(true);
    void load();
  }, [load]);

  // Meta reports a review outcome, or a quality or category change, through the webhook.
  useRealtimeEvent(
    'template:status',
    useCallback(
      ({ data }: RealtimeMessageEvent<{ channelId?: string; templateName?: string; event?: string }>) => {
        if (data?.channelId !== channelId) return;
        void load();
        showToast(`Template "${data.templateName}" is now ${String(data.event || 'updated').toLowerCase()}.`, 'info');
      },
      [channelId, load, showToast]
    )
  );
  useRealtimeEvent(
    'template:health',
    useCallback(
      ({ data }: RealtimeMessageEvent<WhatsAppHealthAlert>) => {
        void load();
        showToast(data?.changes?.[0]?.summary ?? 'A template changed on WhatsApp.', 'info');
      },
      [load, showToast]
    )
  );

  const query = search.trim().toLowerCase();
  const shownDrafts = drafts.filter((draft) => draft.name.toLowerCase().includes(query));
  const shownTemplates = useMemo(
    () =>
      templates.filter((template) => {
        if (tabOf(template) !== activeTab.id) return false;
        const text = template.components?.find((component) => component.type === 'BODY')?.text;
        return [template.name, template.category, text].some((value) => value?.toLowerCase().includes(query));
      }),
    [templates, activeTab.id, query]
  );
  const countOf = (tab: TabId) => (tab === 'drafts' ? drafts.length : templates.filter((t) => tabOf(t) === tab).length);

  /** Runs one change at a time; the buttons are off meanwhile. */
  const run = async (action: () => Promise<void>, failure: string) => {
    setIsBusy(true);
    try {
      await action();
    } catch (err) {
      showToast(messageOf(err, failure), 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const createDraft = (content?: Parameters<typeof templateDraftsApi.create>[1]) =>
    run(async () => {
      const draft = await templateDraftsApi.create(channelId, content);
      navigate(`/templates/drafts/${draft.id}`);
    }, 'Could not create the draft');

  const copyToDraft = ({ name, language, category, components, setup }: WhatsAppTemplate) =>
    createDraft({
      // The old name stays taken on WhatsApp.
      name: `${name.slice(0, 509)}_v2`,
      language: language || 'en',
      category: category === 'UTILITY' ? 'UTILITY' : 'MARKETING',
      components,
      setup: setup ?? {},
    });

  const deleteDraft = async (draft: TemplateDraftSummary) => {
    const message = `The draft "${draft.name || 'Untitled draft'}" will be deleted. This cannot be undone.`;
    if (!(await confirm({ title: 'Delete draft?', message, confirmText: 'Delete', variant: 'danger' }))) return;
    await run(async () => {
      await templateDraftsApi.delete(draft.id);
      setDrafts((current) => current.filter((other) => other.id !== draft.id));
      showToast('Draft deleted', 'success');
    }, 'Could not delete the draft');
  };

  const deleteTemplate = async ({ name }: WhatsAppTemplate) => {
    const message = `"${name}" will be deleted in every language. WhatsApp will not let you reuse this name for 30 days.`;
    if (!(await confirm({ title: 'Delete template?', message, confirmText: 'Delete', variant: 'danger' }))) return;
    await run(async () => {
      await channelsApi.deleteTemplate(channelId, name);
      setTemplates((current) => current.filter((other) => other.name !== name));
      showToast('Template deleted', 'success');
    }, 'Could not delete the template');
  };

  if (channelsError) return <p role="alert" className="py-16 text-center text-sm text-rose-700">{channelsError}</p>;
  if (!channels) return <Spinner size="lg" />;
  if (channels.length === 0) {
    return (
      <div className="py-16 text-center space-y-2">
        <FileText className="w-8 h-8 mx-auto text-gray-300" />
        <p className="text-sm font-semibold text-gray-700">Templates need a WhatsApp channel</p>
        <Link to="/channels" className="text-sm font-semibold text-primary-600 hover:underline">
          Connect WhatsApp
        </Link>
      </div>
    );
  }

  const error = activeTab.id === 'drafts' ? draftsError : templatesError;
  const isEmpty = activeTab.id === 'drafts' ? shownDrafts.length === 0 : shownTemplates.length === 0;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
          <p className="text-xs text-gray-500 mt-1">
            WhatsApp needs an approved template for campaigns and for messages after the 24-hour window.
          </p>
        </div>
        {canManage && (
          <Button onClick={() => createDraft()} disabled={isBusy} icon={<Plus className="w-4 h-4" />}>
            New template
          </Button>
        )}
      </header>

      <div className="flex flex-col sm:flex-row gap-3">
        <select
          aria-label="WhatsApp channel"
          value={channelId}
          onChange={(e) => setSearchParams({ channel: e.target.value, tab: activeTab.id }, { replace: true })}
          className="sm:w-64 rounded-xl border border-gray-200 px-3 py-2 text-sm bg-white"
        >
          {channels.map((channel) => (
            <option key={channel.id} value={channel.id}>
              {channelDisplayLabel(channel)}
            </option>
          ))}
        </select>
        <Input
          aria-label="Search templates"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, category or text"
          leftIcon={<Search className="w-4 h-4" />}
        />
      </div>

      <Tabs
        tabs={TABS.map(({ id, label }) => ({ id, label, badge: isLoading ? undefined : countOf(id) }))}
        activeTab={activeTab.id}
        onChange={showTab}
      />

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {error}{' '}
          <button type="button" onClick={() => void load()} className="font-semibold underline">
            Try again
          </button>
        </div>
      )}
      {isLoading ? (
        <Spinner size="lg" />
      ) : isEmpty && !error ? (
        <p className="py-12 text-center text-xs text-gray-500 border border-dashed border-gray-200 rounded-2xl">
          {query ? 'Nothing matches your search.' : activeTab.empty}
        </p>
      ) : activeTab.id === 'drafts' ? (
        <ul className="space-y-3">
          {shownDrafts.map((draft) => (
            <li key={draft.id} className="p-4 rounded-2xl border border-gray-200 bg-white flex items-center justify-between gap-3">
              <Link to={`/templates/drafts/${draft.id}`} className="min-w-0 flex-1 group">
                <span className="text-xs font-mono font-bold text-gray-900 group-hover:text-primary-600 break-all">
                  {draft.name || 'Untitled draft'}
                </span>{' '}
                <Badge size="sm">{draft.language}</Badge>
                <p className={`text-[11px] mt-1 ${draft.lastError ? 'text-rose-700' : 'text-gray-500'}`}>
                  {draft.lastError ?? `Changed ${formatRelativeTime(draft.updatedAt)}`}
                </p>
              </Link>
              {canManage && (
                <button
                  type="button"
                  aria-label={`Delete draft ${draft.name || 'Untitled draft'}`}
                  onClick={() => void deleteDraft(draft)}
                  disabled={isBusy}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="space-y-3">
          {shownTemplates.map((template) => (
            <TemplateListItem
              key={templateKey(template)}
              template={template}
              canManage={canManage}
              isBusy={isBusy}
              onSetUpValues={() =>
                navigate(
                  `/templates/setup?${new URLSearchParams({ channel: channelId, name: template.name, language: template.language || 'en' })}`
                )
              }
              onCopyToDraft={() => void copyToDraft(template)}
              onDelete={() => void deleteTemplate(template)}
            />
          ))}
        </ul>
      )}
    </div>
  );
};
