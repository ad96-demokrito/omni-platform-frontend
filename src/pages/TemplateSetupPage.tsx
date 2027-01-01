import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { channelsApi } from '../api';
import { Button } from '../components/common/Button';
import { Spinner } from '../components/common/Tabs';
import { TemplatePreview } from '../components/campaigns/TemplatePreview';
import { TemplateValuesSection } from '../components/templates/TemplateValuesSection';
import { useAuth } from '../context/AuthContext';
import { useDialog } from '../context/DialogContext';
import { useToast } from '../context/ToastContext';
import { useContactFields } from '../hooks/useContactFields';
import { getTemplateDraftError, toTemplateMessage, type TemplateDraft } from '../utils/template-message';
import { describeLiveFlows, fillFromSetup } from '../utils/template-setup';
import { findTemplate } from '../utils/whatsapp-templates';

/** Sets where the values of an existing template come from: `?channel=&name=&language=`. */
export const TemplateSetupPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const channelId = searchParams.get('channel') ?? '';
  const name = searchParams.get('name') ?? '';
  const language = searchParams.get('language') ?? '';
  const listUrl = `/templates?channel=${channelId}&tab=approved`;

  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const contactFields = useContactFields();
  const [values, setValues] = useState<TemplateDraft | null>(null);
  const [loaded, setLoaded] = useState('');
  const [isSuggested, setIsSuggested] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const canManage = user?.role === 'owner' || user?.role === 'admin';
  const isDirty = useMemo(() => values !== null && JSON.stringify(values) !== loaded, [values, loaded]);

  useEffect(() => {
    let isCurrent = true;
    const load = async () => {
      const template = findTemplate(await channelsApi.getTemplates(channelId), name, language);
      if (!template) throw new Error('This template is not in the WhatsApp account any more.');
      // Without a suggestion the form is empty, which is fine too.
      const suggestion = template.setup
        ? null
        : await channelsApi.suggestTemplateSetup(channelId, template).then((r) => r.suggestion, () => null);
      if (!isCurrent) return;
      const filled = fillFromSetup(template, template.setup ?? suggestion);
      setValues(filled);
      setLoaded(JSON.stringify(filled));
      setIsSuggested(suggestion !== null);
      setError(template.setupMissing ? `The template changed on WhatsApp and now ${template.setupMissing}.` : null);
    };
    load().catch((err) => isCurrent && setError(err instanceof Error ? err.message : 'Could not load the template'));
    return () => {
      isCurrent = false;
    };
  }, [channelId, name, language]);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const save = async () => {
    if (!values) return;
    const missing = getTemplateDraftError(values);
    setError(missing);
    if (missing) return;
    setIsSaving(true);
    try {
      const { flows } = await channelsApi.getTemplateSetupUsage(channelId, values.template);
      const message = describeLiveFlows(flows);
      if (message && !(await confirm({ title: 'Save the values?', message, confirmText: 'Save' }))) return;
      await channelsApi.saveTemplateSetup(channelId, values.template, toTemplateMessage(values));
      showToast('Template values saved', 'success');
      navigate(listUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the values');
    } finally {
      setIsSaving(false);
    }
  };

  const cancel = async () => {
    const message = 'Your changes to these values are not saved.';
    if (isDirty && !(await confirm({ title: 'Leave without saving?', message, confirmText: 'Leave' }))) return;
    navigate(listUrl);
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-gray-900 truncate">Values of {name}</h1>
          <p className="text-xs text-gray-500">{language} · Used every time this template is sent. No new review by Meta is needed.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={cancel} disabled={isSaving} icon={<ArrowLeft className="w-4 h-4" />}>
            {canManage ? 'Cancel' : 'Back'}
          </Button>
          {canManage && values && (
            <Button onClick={save} isLoading={isSaving}>
              Save values
            </Button>
          )}
        </div>
      </header>

      {error && (
        <div role="alert" className="p-3 rounded-xl border bg-rose-50 border-rose-200 text-xs text-rose-800">
          {error}
        </div>
      )}
      {isSuggested && (
        <p role="note" className="p-3 rounded-xl border bg-sky-50 border-sky-200 text-xs text-sky-900">
          Filled in from the last campaign that used this template. Nothing is saved until you press “Save values”.
        </p>
      )}

      {values ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <fieldset disabled={!canManage || isSaving} className="lg:col-span-7 min-w-0">
            <TemplateValuesSection
              channelId={channelId}
              values={values}
              onChange={setValues}
              contactFields={contactFields}
              canEdit={canManage}
            />
          </fieldset>
          <aside aria-label="Preview" className="lg:col-span-5 lg:sticky lg:top-20">
            <TemplatePreview draft={values} />
          </aside>
        </div>
      ) : error ? (
        <Link to={listUrl} className="text-sm font-semibold text-primary-600 hover:underline">
          Back to templates
        </Link>
      ) : (
        <Spinner size="lg" />
      )}
    </div>
  );
};
