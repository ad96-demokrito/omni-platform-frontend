import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { channelsApi, templateDraftsApi } from '../api';
import { Spinner } from '../components/common/Tabs';
import { TemplateDraftEditor } from '../components/templates/TemplateDraftEditor';
import { useAuth } from '../context/AuthContext';
import type { Channel, SavedTemplateDraft } from '../types';
import { channelDisplayLabel } from '../utils/channel-label';

/** Loads one template draft for the editor. */
export const TemplateDraftPage: React.FC = () => {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const [draft, setDraft] = useState<SavedTemplateDraft | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loadCount, setLoadCount] = useState(0);
  const reload = useCallback(() => setLoadCount((count) => count + 1), []);

  useEffect(() => {
    let isCurrent = true;
    setDraft(null);
    setError(null);
    // Without the channels only the channel's name is missing.
    Promise.all([templateDraftsApi.get(id), channelsApi.list().catch(() => [])])
      .then(([loadedDraft, loadedChannels]) => {
        if (!isCurrent) return;
        setChannels(loadedChannels);
        setDraft(loadedDraft);
      })
      .catch((err) => isCurrent && setError(err instanceof Error ? err.message : 'Could not load the draft'));
    return () => {
      isCurrent = false;
    };
  }, [id, loadCount]);

  if (error) {
    return (
      <div role="alert" className="py-16 text-center space-y-3">
        <p className="text-sm text-gray-700">{error}</p>
        <div className="flex justify-center gap-4 text-sm font-semibold text-primary-600">
          <button type="button" onClick={reload} className="hover:underline">
            Try again
          </button>
          <Link to="/templates" className="hover:underline">
            Back to templates
          </Link>
        </div>
      </div>
    );
  }
  if (!draft) return <Spinner size="lg" />;
  if (draft.status === 'submitted') return <Navigate to={`/templates?channel=${draft.channelId}&tab=review`} replace />;

  const channel = channels.find((c) => c.id === draft.channelId);
  return (
    <TemplateDraftEditor
      key={`${draft.id}:${loadCount}`}
      draft={draft}
      channelName={channel ? channelDisplayLabel(channel) : 'WhatsApp'}
      canManage={user?.role === 'owner' || user?.role === 'admin'}
      onReload={reload}
    />
  );
};
