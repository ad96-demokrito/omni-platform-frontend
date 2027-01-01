import React, { useMemo, useState } from 'react';
import { ArrowLeft, GalleryHorizontal, Info, Send, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { templateDraftsApi } from '../../api';
import { ApiError } from '../../api/client';
import { useDialog } from '../../context/DialogContext';
import { useToast } from '../../context/ToastContext';
import { useContactFields } from '../../hooks/useContactFields';
import { useDraftAutosave, type SaveState } from '../../hooks/useDraftAutosave';
import type { SavedTemplateDraft, WhatsAppTemplate } from '../../types';
import { CAROUSEL_MAX_CARDS } from '../../utils/carousel-template';
import { buildComponents, formFromDraft, getTemplateFormError, toDraftContent, toPreviewData, type TemplateFormState } from '../../utils/template-form';
import { getTemplateDraftError, toTemplateMessage, type TemplateDraft } from '../../utils/template-message';
import { fillFromSetup, followForm, toDraftSetup, withSamples } from '../../utils/template-setup';
import { CarouselCardsEditor } from '../channels/CarouselCardsEditor';
import { WhatsAppTemplateLivePreview } from '../channels/WhatsAppTemplateLivePreview';
import { Button } from '../common/Button';
import { TemplateBodySection } from './TemplateBodySection';
import { TemplateButtonsSection } from './TemplateButtonsSection';
import { TemplateHeaderSection } from './TemplateHeaderSection';
import { TemplateInfoSection } from './TemplateInfoSection';
import { FIELD_CLASS, TemplateSection } from './TemplateSection';
import { TemplateValuesSection } from './TemplateValuesSection';

const SAVE_LABEL: Record<SaveState, string> = {
  saved: 'Saved',
  saving: 'Saving…',
  failed: 'Not saved',
  conflict: 'Not saved',
};

interface TemplateDraftEditorProps {
  draft: SavedTemplateDraft;
  channelName: string;
  /** Owners and admins; others can only read. */
  canManage: boolean;
  /** Loads the draft again, for example after someone else changed it. */
  onReload: () => void;
}

/** Writes a template draft and its values. Saves by itself. */
export const TemplateDraftEditor: React.FC<TemplateDraftEditorProps> = ({ draft, channelName, canManage, onReload }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const contactFields = useContactFields();
  const [form, setForm] = useState(() => formFromDraft(draft));
  const [setup, setSetup] = useState(draft.setup);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [problem, setProblem] = useState<string | null>(draft.lastError);

  // While WhatsApp may have the template already, changing it here would make the two differ.
  const isWaiting = draft.status !== 'draft';
  const canEdit = canManage && !isWaiting && !isSubmitting;

  const values = useMemo(() => {
    const template: WhatsAppTemplate = { name: form.name, language: form.language, components: buildComponents(form) };
    return fillFromSetup(template, setup);
  }, [form, setup]);
  const autosave = useDraftAutosave(draft, toDraftContent(form, toDraftSetup(values)), canManage && !isWaiting);

  const updateForm = (updates: Partial<TemplateFormState>) => {
    const next = { ...form, ...updates };
    setProblem(null);
    setForm(next);
    setSetup(followForm(setup, form, next));
  };
  const updateValues = (next: TemplateDraft) => {
    setProblem(null);
    setForm(withSamples(form, values, next, contactFields.fields));
    setSetup(toTemplateMessage(next));
  };

  const findProblem = (): string | null => {
    const formError = getTemplateFormError(form);
    if (formError) return formError;
    const hasValues = Object.keys(toDraftSetup(values)).length > 0;
    return hasValues ? getTemplateDraftError(values) : null;
  };

  const submit = async () => {
    const found = findProblem();
    setProblem(found);
    if (found) return;
    const confirmed = await confirm({
      title: 'Send for review?',
      message: `"${form.name}" will be sent to Meta. After that its text cannot be changed here.`,
      confirmText: 'Send for review',
    });
    if (!confirmed) return;

    setIsSubmitting(true);
    try {
      const version = isWaiting ? draft.version : await autosave.flush();
      if (version === null) return; // the save problem is on screen
      await templateDraftsApi.submit(draft.id, version);
      showToast('Template sent to Meta for review', 'success');
      navigate(`/templates?channel=${draft.channelId}&tab=review`);
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not send the template');
      // The draft is in another state now.
      const code = err instanceof ApiError ? err.code : undefined;
      if (code && ['SUBMIT_UNKNOWN', 'DRAFT_SUBMITTED', 'DRAFT_SUBMITTING', 'DRAFT_CHANGED'].includes(code)) onReload();
    } finally {
      setIsSubmitting(false);
    }
  };

  const remove = async () => {
    const confirmed = await confirm({
      title: 'Delete draft?',
      message: `The draft "${form.name || 'Untitled draft'}" will be deleted. This cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await templateDraftsApi.delete(draft.id);
      showToast('Draft deleted', 'success');
      navigate(`/templates?channel=${draft.channelId}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete the draft', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link
            to={`/templates?channel=${draft.channelId}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Templates
          </Link>
          <h1 className="text-xl font-bold text-gray-900 truncate">{form.name || 'Untitled draft'}</h1>
          <p className="text-xs text-gray-500">
            {channelName}
            {canManage && !isWaiting && <span role="status"> · {SAVE_LABEL[autosave.state]}</span>}
          </p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={remove} disabled={isSubmitting} icon={<Trash2 className="w-4 h-4" />}>
              Delete draft
            </Button>
            <Button
              onClick={submit}
              isLoading={isSubmitting}
              disabled={autosave.state === 'conflict'}
              icon={<Send className="w-4 h-4" />}
            >
              Send for review
            </Button>
          </div>
        )}
      </header>

      {!canManage && <Notice tone="info">Only owners and admins can change drafts.</Notice>}
      {problem && <Notice tone="error">{problem}</Notice>}
      {autosave.error && (
        <Notice tone="error">
          {autosave.error}{' '}
          {autosave.state === 'conflict' ? (
            <button type="button" onClick={onReload} className="font-semibold underline">
              Load the latest version
            </button>
          ) : (
            <button type="button" onClick={() => void autosave.flush()} className="font-semibold underline">
              Try again
            </button>
          )}
        </Notice>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <fieldset disabled={!canEdit} className="lg:col-span-7 min-w-0 space-y-5">
          <TemplateInfoSection form={form} onChange={updateForm} />
          {!form.isCarousel && <TemplateHeaderSection form={form} onChange={updateForm} disabled={!canEdit} />}
          <TemplateBodySection form={form} onChange={updateForm} />
          {form.isCarousel ? (
            <TemplateSection
              title="Cards"
              icon={<GalleryHorizontal className="w-4 h-4 text-purple-500" />}
              aside={`${form.carousel.cards.length} / ${CAROUSEL_MAX_CARDS}`}
            >
              <CarouselCardsEditor value={form.carousel} onChange={(carousel) => updateForm({ carousel })} />
            </TemplateSection>
          ) : (
            <>
              <TemplateSection
                title="Footer (optional)"
                icon={<Info className="w-4 h-4 text-sky-500" />}
                aside={`${form.footerText.length} / 60`}
              >
                <input
                  type="text"
                  aria-label="Footer text"
                  maxLength={60}
                  placeholder="e.g. Reply STOP to unsubscribe"
                  value={form.footerText}
                  onChange={(e) => updateForm({ footerText: e.target.value })}
                  className={FIELD_CLASS}
                />
              </TemplateSection>
              <TemplateButtonsSection buttons={form.buttons} onChange={(buttons) => updateForm({ buttons })} />
            </>
          )}
          <TemplateValuesSection
            channelId={draft.channelId}
            values={values}
            onChange={updateValues}
            contactFields={contactFields}
            canEdit={canEdit}
          />
        </fieldset>
        <aside aria-label="Preview" className="lg:col-span-5 lg:sticky lg:top-20">
          <WhatsAppTemplateLivePreview data={toPreviewData(form, channelName)} />
        </aside>
      </div>
    </div>
  );
};

const Notice: React.FC<{ tone: 'info' | 'error'; children: React.ReactNode }> = ({ tone, children }) => (
  <div
    role={tone === 'error' ? 'alert' : 'note'}
    className={`p-3 rounded-xl border text-xs ${
      tone === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-sky-50 border-sky-200 text-sky-900'
    }`}
  >
    {children}
  </div>
);
