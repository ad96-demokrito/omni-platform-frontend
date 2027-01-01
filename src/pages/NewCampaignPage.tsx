import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Megaphone,
  Zap,
  Repeat,
  GitBranch,
  Users,
  Eye,
  Save,
  CheckCircle2,
  Layers,
  Sparkles,
  Filter,
  AlertTriangle,
  AlertCircle,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import { campaignsApi, channelsApi, contactsApi, flowsApi } from '../api';
import type { Channel, Flow, WhatsAppTemplate } from '../types';
import { getTierInfo, calculateTierCapacity } from '../lib/whatsapp-tiers';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { QualityBadge } from '../components/common/QualityBadge';
import { isTemplateSendable, numberHealthWarnings, phoneStatusIsBad } from '../lib/whatsapp-health';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Spinner } from '../components/common/Tabs';
import { AudiencePicker, toCampaignAudience, type AudienceSelection } from '../components/campaigns/AudiencePicker';
import {
  createDripStep,
  DripStepsEditor,
  getDripStepsError,
  toDripSteps,
  type DripStepDraft,
} from '../components/campaigns/DripStepsEditor';
import { TemplateMessageEditor } from '../components/campaigns/TemplateMessageEditor';
import { useAudienceSummary } from '../hooks/useAudienceSummary';
import {
  fillSampleName,
  getTemplateDraftError,
  toTemplateMessage,
  type TemplateDraft,
} from '../utils/template-message';
import { replaceTemplate, startTemplateDraft } from '../utils/template-setup';
import { cn } from '../lib/utils';
import { usePermissions } from '../hooks/usePermissions';
import { channelDisplayLabel, pickDefaultChannel } from '../utils/channel-label';

export const NewCampaignPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { canManage } = usePermissions();

  const [campaignType, setCampaignType] = useState<'flow' | 'broadcast' | 'drip'>('broadcast');
  const [name, setName] = useState('');
  const [selectedChannelId, setSelectedChannelId] = useState('');
  const [channels, setChannels] = useState<Channel[]>([]);
  const [flows, setFlows] = useState<Flow[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [attributeKeys, setAttributeKeys] = useState<string[]>([]);

  // Flow Automation selection
  const [selectedFlowId, setSelectedFlowId] = useState<string>('');

  const [audience, setAudience] = useState<AudienceSelection>({ mode: 'all', tags: [], contactIds: [] });

  // Broadcast fields
  const [broadcastSubtype, setBroadcastSubtype] = useState<'template' | 'text'>('template');
  const [broadcastMessage, setBroadcastMessage] = useState('');

  // WhatsApp HSM Template broadcast states
  const [channelTemplates, setChannelTemplates] = useState<WhatsAppTemplate[]>([]);
  const [broadcastDraft, setBroadcastDraft] = useState<TemplateDraft | null>(null);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);

  // Drip fields
  const [dripSteps, setDripSteps] = useState<DripStepDraft[]>(() => [createDripStep(0), createDripStep(24)]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [channelsData, flowsData, tagsData, attributeKeysData] = await Promise.all([
          channelsApi.list(),
          flowsApi.list().catch(() => []),
          contactsApi.getTags().catch(() => []),
          contactsApi.getAttributeKeys().catch(() => []),
        ]);
        // A disconnected channel cannot send, so it is not offered for new campaigns.
        const connectedChannels = channelsData.filter((c) => c.status === 'active');
        setChannels(connectedChannels);
        setFlows(flowsData);
        setAvailableTags(tagsData);
        setAttributeKeys(attributeKeysData);

        const defaultChannel = pickDefaultChannel(connectedChannels);
        if (defaultChannel) setSelectedChannelId(defaultChannel.id);

        const publishedFlow = flowsData.find((f) => f.status === 'published') || flowsData[0];
        if (publishedFlow) {
          setSelectedFlowId(publishedFlow.id);
        }
      } catch (err) {
        showToast('Failed to load initial data for campaign creation', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const selectedChannel = channels.find((c) => c.id === selectedChannelId);
  const isWhatsAppChannel = selectedChannel?.type === 'whatsapp';

  // Contacts and templates belong to one channel, so choices made for another channel are dropped.
  useEffect(() => {
    if (!selectedChannelId) return;
    setAudience((previous) => ({ ...previous, contactIds: [] }));
    setDripSteps((steps) => steps.map((step) => ({ ...step, draft: null })));
    setChannelTemplates([]);
    setBroadcastDraft(null);
    setBroadcastSubtype(isWhatsAppChannel ? 'template' : 'text');
    if (!isWhatsAppChannel) return;

    let isCurrent = true;
    setIsLoadingTemplates(true);
    channelsApi
      .getTemplates(selectedChannelId)
      .then((templates) => {
        if (!isCurrent) return;
        // Only approved templates can be launched.
        const approved = (templates || []).filter(isTemplateSendable);
        setChannelTemplates(approved);
        if (approved.length > 0) setBroadcastDraft(startTemplateDraft(approved[0]));
      })
      .catch((err) => {
        if (isCurrent) showToast(err instanceof Error ? err.message : 'Failed to load WhatsApp templates', 'error');
      })
      .finally(() => {
        if (isCurrent) setIsLoadingTemplates(false);
      });
    return () => {
      isCurrent = false;
    };
  }, [selectedChannelId, isWhatsAppChannel, showToast]);

  const handleTemplateSaved = (template: WhatsAppTemplate) =>
    setChannelTemplates((templates) => replaceTemplate(templates, template));

  const campaignAudience = toCampaignAudience(audience);
  const audienceCount = useAudienceSummary(canManage ? selectedChannelId : '', campaignAudience);
  /** Contacts who opted out are skipped, so they do not count as recipients. */
  const recipientCount = audienceCount.summary ? audienceCount.summary.total - audienceCount.summary.optedOut : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter a campaign name', 'error');
      return;
    }

    if (!selectedChannelId) {
      showToast('Please select a channel', 'error');
      return;
    }

    if (campaignType === 'flow' && !selectedFlowId) {
      showToast('Please select a visual Flow for this campaign', 'error');
      return;
    }

    if (campaignType === 'broadcast') {
      if (broadcastSubtype === 'template') {
        if (!broadcastDraft) {
          showToast('Please select a WhatsApp template for this broadcast', 'error');
          return;
        }
        const templateError = getTemplateDraftError(broadcastDraft);
        if (templateError) {
          showToast(templateError, 'error');
          return;
        }
      } else {
        if (!broadcastMessage.trim()) {
          showToast('Please enter a broadcast message', 'error');
          return;
        }
      }
    }

    if (campaignType === 'drip') {
      const stepError = getDripStepsError(dripSteps, isWhatsAppChannel);
      if (stepError) {
        showToast(stepError, 'error');
        return;
      }
    }

    if (!campaignAudience) {
      showToast(audience.mode === 'tags' ? 'Select at least one tag' : 'Select at least one contact', 'error');
      return;
    }
    if (audienceCount.summary?.total === 0) {
      showToast('No contacts match this audience', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      let definition: Record<string, unknown>;
      if (campaignType === 'flow') {
        definition = { flowId: selectedFlowId };
      } else if (campaignType === 'drip') {
        definition = { steps: toDripSteps(dripSteps, isWhatsAppChannel) };
      } else if (broadcastSubtype === 'template' && broadcastDraft) {
        const { name: templateName, language, params, ...content } = toTemplateMessage(broadcastDraft);
        definition = { templateName, templateLanguage: language, templateParams: params, ...content };
      } else {
        definition = { text: broadcastMessage.trim() };
      }

      const campaign = await campaignsApi.create({
        name: name.trim(),
        type: campaignType,
        channelId: selectedChannelId,
        audience: campaignAudience,
        definition,
      });

      if (campaign.launch_problem) {
        showToast(`Saved as a draft, but it cannot be sent yet. ${campaign.launch_problem}`, 'error', 10000);
      } else {
        showToast(`Campaign "${name}" created with ${campaign.total_recipients ?? 0} recipients!`, 'success');
      }
      navigate('/campaigns');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create campaign', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedFlow = flows.find((f) => f.id === selectedFlowId);
  const channelTier = selectedChannel?.messagingLimitTier || selectedChannel?.messaging_limit_tier;
  const tierInfo = useMemo(() => getTierInfo(channelTier), [channelTier]);
  const channelQuality = selectedChannel?.qualityRating || selectedChannel?.quality_rating;
  // Warn only: the user can still send. A weak number or template can get the number restricted by Meta.
  const healthWarnings = useMemo(() => {
    if (!selectedChannel || selectedChannel.type !== 'whatsapp') return [];
    const warnings = numberHealthWarnings(selectedChannel);
    const templateQuality = (broadcastDraft?.template.quality_score ?? '').toUpperCase();
    if (templateQuality === 'RED') {
      warnings.push('The selected template has a RED quality score. Meta may pause it, which would stop this campaign.');
    } else if (templateQuality === 'YELLOW') {
      warnings.push('The selected template has a YELLOW quality score. Recipients are reacting badly to it.');
    }
    return warnings;
  }, [selectedChannel, broadcastDraft]);
  const tierCapacity = useMemo(
    () => calculateTierCapacity(recipientCount, tierInfo.limit),
    [recipientCount, tierInfo.limit]
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-200">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/campaigns" className="shrink-0">
            <Button variant="outline" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Create New Campaign</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Launch WhatsApp HSM templates, Flow Builder automations, or multi-step drips targeted by tags
            </p>
          </div>
        </div>

        {canManage && (
          <Button
            variant="primary"
            size="sm"
            onClick={handleSubmit}
            isLoading={isSubmitting}
            icon={<Save className="w-4 h-4" />}
          >
            Create Campaign
          </Button>
        )}
      </div>

      {!canManage && (
        <p role="status" className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-900">
          Only owners and admins can create campaigns.
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Campaign Execution Mode */}
        <Card className="p-6 space-y-5">
          <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-primary-600" />
            1. Campaign Execution Mode
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Flow Automation Mode */}
            <button
              type="button"
              aria-pressed={campaignType === 'flow'}
              onClick={() => setCampaignType('flow')}
              className={cn(
                'text-left p-4 rounded-2xl border-2 cursor-pointer transition-all duration-150 space-y-2 relative',
                campaignType === 'flow'
                  ? 'border-emerald-600 bg-emerald-50/50 shadow-sm ring-2 ring-emerald-500/20'
                  : 'border-gray-200 hover:border-gray-300'
              )}
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <GitBranch className="w-5 h-5" />
                </div>
                {campaignType === 'flow' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
              </div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-gray-900">Flow Builder Automation</h3>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                Run an interactive visual flow with WhatsApp template buttons, auto-retries, wait nodes, and branching.
              </p>
            </button>

            {/* Instant Broadcast (Template or Text) */}
            <button
              type="button"
              aria-pressed={campaignType === 'broadcast'}
              onClick={() => setCampaignType('broadcast')}
              className={cn(
                'text-left p-4 rounded-2xl border-2 cursor-pointer transition-all duration-150 space-y-2',
                campaignType === 'broadcast'
                  ? 'border-blue-600 bg-blue-50/50 shadow-sm ring-2 ring-blue-500/20'
                  : 'border-gray-200 hover:border-gray-300'
              )}
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Zap className="w-5 h-5" />
                </div>
                {campaignType === 'broadcast' && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
              </div>
              <h3 className="text-sm font-bold text-gray-900">Direct Broadcast</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Broadcast an approved WhatsApp HSM template with media or a direct message to targeted contacts.
              </p>
            </button>

            {/* Drip Sequence */}
            <button
              type="button"
              aria-pressed={campaignType === 'drip'}
              onClick={() => setCampaignType('drip')}
              className={cn(
                'text-left p-4 rounded-2xl border-2 cursor-pointer transition-all duration-150 space-y-2',
                campaignType === 'drip'
                  ? 'border-purple-600 bg-purple-50/50 shadow-sm ring-2 ring-purple-500/20'
                  : 'border-gray-200 hover:border-gray-300'
              )}
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                  <Repeat className="w-5 h-5" />
                </div>
                {campaignType === 'drip' && <CheckCircle2 className="w-5 h-5 text-purple-600" />}
              </div>
              <h3 className="text-sm font-bold text-gray-900">Timed Drip Sequence</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Send a timed sequence of follow-up messages spaced across hours or days.
              </p>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <Input
              label="Campaign Name"
              placeholder="e.g. Festival Offer Broadcast - WhatsApp"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Target Channel
              </label>
              <select
                aria-label="Target channel"
                value={selectedChannelId}
                onChange={(e) => setSelectedChannelId(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm bg-white"
                required
              >
                {channels.map((c) => {
                  const isWa = c.type === 'whatsapp';
                  const tInfo = isWa ? getTierInfo(c.messagingLimitTier || c.messaging_limit_tier) : null;
                  const quality = isWa ? (c.qualityRating || c.quality_rating) : null;
                  const badStatus = isWa && phoneStatusIsBad(c.phoneStatus || c.phone_status);
                  return (
                    <option key={c.id} value={c.id}>
                      {channelDisplayLabel(c)} ({c.type}){tInfo ? ` • ${tInfo.shortLabel}` : ''}
                      {quality ? ` • Quality ${quality}` : ''}
                      {badStatus ? ` • ${c.phoneStatus || c.phone_status}` : ''}
                    </option>
                  );
                })}
              </select>
              {healthWarnings.length > 0 && (
                <div
                  role="alert"
                  className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <div className="space-y-1">
                    <p className="font-bold text-amber-800">Check this before sending</p>
                    <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-800">
                      {healthWarnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                    </ul>
                    <p className="text-[11px] text-amber-700">This is a warning only; you can still send.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Step 2: Content or Flow Configuration */}
        <Card className="p-6 space-y-5">
          <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
            {campaignType === 'flow' ? (
              <GitBranch className="w-4 h-4 text-emerald-600" />
            ) : campaignType === 'broadcast' ? (
              <Zap className="w-4 h-4 text-blue-600" />
            ) : (
              <Repeat className="w-4 h-4 text-purple-600" />
            )}
            2. {campaignType === 'flow' ? 'Select Visual Flow' : campaignType === 'broadcast' ? 'Broadcast Message & Media' : 'Drip Sequence'}
          </h2>

          {/* 1. Flow Builder Selection */}
          {campaignType === 'flow' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Choose Flow Automation
                </label>
                <select
                  aria-label="Flow automation"
                  value={selectedFlowId}
                  onChange={(e) => setSelectedFlowId(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm bg-white font-medium"
                  required
                >
                  <option value="" disabled>
                    -- Select a flow --
                  </option>
                  {flows.map((flow) => (
                    <option key={flow.id} value={flow.id}>
                      {flow.name} ({flow.status === 'published' ? 'Published' : 'Draft'} • v{flow.version})
                    </option>
                  ))}
                </select>
                {isWhatsAppChannel && (
                  <p className="text-[11px] text-gray-500">
                    WhatsApp only delivers approved templates to people who have not written in the last 24 hours, so the
                    first message on every path of the flow must be an approved template.
                  </p>
                )}
              </div>

              {/* Selected Flow Details Card */}
              {selectedFlow ? (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-emerald-950">{selectedFlow.name}</h4>
                        <p className="text-[10px] text-emerald-700">
                          {selectedFlow.definition?.nodes?.length || 0} nodes • Entry Node:{' '}
                          <code className="font-mono font-bold">{selectedFlow.definition?.entryNodeId || 'N/A'}</code>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge variant={selectedFlow.status === 'published' ? 'success' : 'warning'} size="sm">
                        {selectedFlow.status}
                      </Badge>
                      <Link to={`/flows/${selectedFlow.id}`} target="_blank">
                        <Button variant="outline" size="sm" className="text-xs py-1 h-7">
                          Edit in Flow Builder
                        </Button>
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-emerald-200/60 text-[11px] text-emerald-900">
                    <div>
                      <span className="text-emerald-700 font-semibold block text-[10px]">WhatsApp Templates:</span>
                      <span>
                        {selectedFlow.definition?.nodes?.filter((n) => n.type === 'template').length || 0}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-700 font-semibold block text-[10px]">Auto-Retry & Waits:</span>
                      <span>
                        {selectedFlow.definition?.nodes?.filter((n) => n.type === 'wait' || (n as any).retryConfig?.maxRetries).length || 0}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-700 font-semibold block text-[10px]">Conditions / Branches:</span>
                      <span>
                        {selectedFlow.definition?.nodes?.filter((n) => n.type === 'condition').length || 0}
                      </span>
                    </div>
                    <div>
                      <span className="text-emerald-700 font-semibold block text-[10px]">Handoffs / Actions:</span>
                      <span>
                        {selectedFlow.definition?.nodes?.filter((n) => n.type === 'handoff' || n.type === 'action').length || 0}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  No visual flows found. Go to <b>Flow Builder</b> to design an automated conversation tree with templates, buttons, and retry timers.
                </div>
              )}
            </div>
          )}

          {/* 2. Broadcast Campaign Configuration */}
          {campaignType === 'broadcast' && (
            <div className="space-y-5">
              {/* WhatsApp Broadcast Format Selector (Template vs Text) */}
              {isWhatsAppChannel && (
                <div className="flex items-center gap-2 p-1 bg-gray-100/80 rounded-xl w-fit border border-gray-200">
                  <button
                    type="button"
                    onClick={() => setBroadcastSubtype('template')}
                    className={cn(
                      'px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5',
                      broadcastSubtype === 'template'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    )}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                    WhatsApp HSM Template (Recommended)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBroadcastSubtype('text')}
                    className={cn(
                      'px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5',
                      broadcastSubtype === 'text'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    )}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Plain Text Broadcast
                  </button>
                </div>
              )}

              {/* Template Mode */}
              {broadcastSubtype === 'template' && isWhatsAppChannel ? (
                <TemplateMessageEditor
                  id="broadcast"
                  templates={channelTemplates}
                  isLoading={isLoadingTemplates}
                  draft={broadcastDraft}
                  onChange={setBroadcastDraft}
                  attributeKeys={attributeKeys}
                  channelId={selectedChannelId}
                  onTemplateSaved={handleTemplateSaved}
                  disabled={isSubmitting}
                />
              ) : (
                /* Plain Text Broadcast */
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Message Text
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Hi {{name}}, we are excited to announce our new special offer! Visit..."
                      value={broadcastMessage}
                      onChange={(e) => setBroadcastMessage(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 p-3 text-sm focus:outline-none focus:border-primary-500"
                      required
                    />
                    <p className="text-[11px] text-gray-500">
                      Tip: Use <code>&#123;&#123;name&#125;&#125;</code> to personalize each message with the contact's name, or{' '}
                      <code>&#123;&#123;name|there&#125;&#125;</code> to write “there” when the name is empty.
                    </p>
                  </div>

                  {broadcastMessage && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-gray-100 space-y-1.5">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> Sample Preview (Interpolated)
                      </span>
                      <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs text-gray-800 shadow-xs max-w-md">
                        {fillSampleName(broadcastMessage)}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3. Drip Sequence */}
          {campaignType === 'drip' && (
            <DripStepsEditor
              steps={dripSteps}
              onChange={setDripSteps}
              usesTemplates={isWhatsAppChannel}
              templates={channelTemplates}
              isLoadingTemplates={isLoadingTemplates}
              attributeKeys={attributeKeys}
              channelId={selectedChannelId}
              onTemplateSaved={handleTemplateSaved}
              disabled={isSubmitting}
            />
          )}
        </Card>

        {/* Step 3: Audience Criteria & Dynamic Target Count */}
        <Card className="p-6 space-y-5">
          <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-gray-100">
            <Users className="w-4 h-4 text-primary-600" />
            3. Target Audience Selection
          </h2>

          <AudiencePicker
            channelId={selectedChannelId}
            availableTags={availableTags}
            value={audience}
            onChange={setAudience}
            count={audienceCount}
          />

          {/* WhatsApp 24-Hour Messaging Tier Capacity & Health Status */}
          {isWhatsAppChannel && (
            <div
              className={cn(
                'p-4 rounded-2xl border transition-all space-y-3.5',
                tierCapacity.isExceeded
                  ? 'bg-rose-50/70 border-rose-200 text-rose-950 ring-2 ring-rose-500/20'
                  : tierCapacity.isWarning
                  ? 'bg-amber-50/70 border-amber-200 text-amber-950 ring-2 ring-amber-500/20'
                  : 'bg-gradient-to-br from-purple-50/60 via-slate-50 to-purple-50/30 border-purple-200/80 text-gray-900'
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      'p-1.5 rounded-lg shrink-0',
                      tierCapacity.isExceeded
                        ? 'bg-rose-100 text-rose-700'
                        : tierCapacity.isWarning
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-purple-100 text-purple-700'
                    )}
                  >
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold flex items-center gap-1.5">
                      <span>WhatsApp 24h Messaging Tier Capacity</span>
                      <span className="font-normal text-[11px] opacity-75">
                        ({selectedChannel ? channelDisplayLabel(selectedChannel) : 'Channel'})
                      </span>
                    </h4>
                    <p className="text-[11px] opacity-75">
                      Meta rolling 24-hour business-initiated conversation quota.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border shadow-xs',
                      tierCapacity.isExceeded
                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                        : tierCapacity.isWarning
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : 'bg-purple-100 text-purple-800 border-purple-200'
                    )}
                  >
                    <Zap className="w-3 h-3" />
                    {tierInfo.label}
                  </span>
                  <span className="text-xs font-mono font-bold">
                    {recipientCount} / {tierInfo.formattedLimit} ({tierCapacity.percentage}%)
                  </span>
                </div>
              </div>

              {/* Real-time Capacity Progress Bar */}
              <div className="space-y-1.5">
                <div className="w-full h-2.5 bg-gray-200/80 rounded-full overflow-hidden p-0.5">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      tierCapacity.isExceeded
                        ? 'bg-gradient-to-r from-rose-500 to-red-600'
                        : tierCapacity.isWarning
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                        : 'bg-gradient-to-r from-purple-500 to-indigo-600'
                    )}
                    style={{ width: `${tierCapacity.percentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-medium opacity-70">
                  <span>0 contacts</span>
                  <span>50% threshold</span>
                  <span>Limit: {tierInfo.formattedLimit} contacts / 24h</span>
                </div>
              </div>

              {/* Contextual Status Alerts & Mitigations */}
              {tierCapacity.isExceeded ? (
                <div className="p-3.5 rounded-xl bg-white/90 border border-rose-200 space-y-2 text-xs">
                  <div className="flex items-start gap-2 text-rose-700 font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span>⚠️ Audience Exceeds WhatsApp 24-Hour Tier Capacity by {tierCapacity.exceededBy} Contacts!</span>
                      <p className="font-normal text-[11px] text-rose-900/80 mt-0.5 leading-relaxed">
                        Your targeted audience ({recipientCount} contacts) exceeds your Meta channel limit of {tierInfo.formattedLimit} unique conversations per 24 hours. Messages sent beyond this limit will be rejected by Meta Cloud API (Error 131048 / 131056).
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-rose-100 text-[11px] space-y-1 text-gray-700">
                    <p className="font-bold text-gray-900">Recommended Actionable Mitigations:</p>
                    <ul className="list-disc list-inside space-y-0.5 pl-1 text-gray-600">
                      <li>
                        <b>Filter by Tag:</b> Choose tags so that the campaign reaches fewer than {tierInfo.formattedLimit} contacts.
                      </li>
                      <li>
                        <b>Scale Meta Tier:</b> Complete Meta Business Verification in Meta Business Suite to scale from Tier 250 to Tier 1K (1,000 / day) or higher.
                      </li>
                    </ul>
                  </div>
                </div>
              ) : tierCapacity.isWarning ? (
                <div className="p-3 rounded-xl bg-white/90 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <div className="space-y-0.5">
                    <p className="font-bold text-amber-800">
                      Approaching 24-Hour Tier Limit ({tierCapacity.percentage}% Capacity Used)
                    </p>
                    <p className="text-[11px] text-amber-700 leading-relaxed">
                      You have <b>{tierCapacity.remaining}</b> contacts remaining in your 24-hour limit ({tierInfo.formattedLimit} total). If you send other messages today, some may be throttled by Meta.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-white/80 border border-purple-100 flex items-center justify-between text-xs text-gray-700">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-[11px]">
                      Audience is well within your 24-hour messaging capacity ({tierCapacity.remaining} contacts remaining).
                    </span>
                  </div>
                  <QualityBadge rating={channelQuality} label="Meta quality" />
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Submit Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          {isWhatsAppChannel && tierCapacity.isExceeded ? (
            <div className="flex items-center gap-1.5 text-xs text-rose-700 font-semibold bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Audience exceeds 24h tier limit ({recipientCount} &gt; {tierInfo.formattedLimit}). Messages past the cap will fail.</span>
            </div>
          ) : (
            <div />
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/campaigns">
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </Link>
            {canManage && (
              <Button
                variant="primary"
                type="submit"
                isLoading={isSubmitting}
                icon={<Save className="w-4 h-4" />}
              >
                {tierCapacity.isExceeded
                  ? `Create Campaign (${recipientCount} Recipients - Exceeds Tier)`
                  : `Create & Prepare Campaign (${recipientCount} Recipients)`}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};
