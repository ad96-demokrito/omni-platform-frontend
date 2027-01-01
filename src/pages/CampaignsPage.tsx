import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Megaphone,
  Plus,
  Clock,
  CheckCircle2,
  Send,
  Users,
  MessageSquare,
  Calendar,
  Zap,
  Repeat,
  GitBranch,
  Layers,
  Trash2,
  Tag as TagIcon,
  BarChart3,
  Eye,
} from 'lucide-react';
import { campaignsApi } from '../api';
import type { Campaign, CampaignStatus, DripStep } from '../types';
import { useToast } from '../context/ToastContext';
import { useDialog } from '../context/DialogContext';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Spinner } from '../components/common/Tabs';
import { formatDateTime, cn } from '../lib/utils';
import { usePermissions } from '../hooks/usePermissions';
import { describeCampaignLaunch, describeDripStep } from '../utils/campaign-send';

const STATUS_FILTERS: Array<'all' | CampaignStatus> = [
  'all',
  'draft',
  'sending',
  'paused',
  'completed',
  'partially_failed',
  'failed',
  'cancelled',
];
const FINISHED_STATUSES: CampaignStatus[] = ['completed', 'partially_failed', 'failed'];

export const CampaignsPage: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'flow' | 'broadcast' | 'drip'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | CampaignStatus>('all');
  const [sendingId, setSendingId] = useState<string | null>(null);

  const { showToast } = useToast();
  const { canManage } = usePermissions();
  const { confirm } = useDialog();

  const loadCampaigns = async () => {
    setIsLoading(true);
    try {
      const data = await campaignsApi.list();
      setCampaigns(data);
    } catch (err) {
      showToast('Failed to load campaigns', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const handleSendCampaign = async (campaign: Campaign) => {
    const isDrip = campaign.type === 'drip';
    const ok = await confirm({
      title: isDrip ? 'Start Drip Sequence' : 'Execute Broadcast Campaign',
      message: isDrip
        ? 'Start this drip sequence now? The first message goes out shortly (after its delay, if one is set) and the remaining steps follow on their schedule.'
        : 'Are you sure you want to execute and send this campaign now?',
      confirmText: isDrip ? 'Start Drip' : 'Send Broadcast',
      variant: 'primary',
    });
    if (!ok) return;

    setSendingId(campaign.id);
    try {
      const res = await campaignsApi.send(campaign.id);
      showToast(describeCampaignLaunch(res), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send campaign', 'error');
    } finally {
      setSendingId(null);
      // After an error too: the campaign may have started anyway (a timeout, or a colleague sent it first).
      loadCampaigns();
    }
  };

  const handleDeleteCampaign = async (campaignId: string) => {
    const ok = await confirm({
      title: 'Delete Campaign',
      message: 'Are you sure you want to delete this campaign? This action cannot be undone.',
      confirmText: 'Delete Campaign',
      variant: 'danger',
    });
    if (!ok) return;

    try {
      await campaignsApi.delete(campaignId);
      setCampaigns((prev) => prev.filter((c) => c.id !== campaignId));
      showToast('Campaign deleted', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete campaign', 'error');
    }
  };

  // Filter campaigns
  const filteredCampaigns = campaigns.filter((c) => {
    const matchesType = filterType === 'all' || c.type === filterType;
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchesType && matchesStatus;
  });

  const draftCount = campaigns.filter((c) => c.status === 'draft').length;
  const sendingCount = campaigns.filter((c) => c.status === 'sending').length;
  const finishedCount = campaigns.filter((c) => FINISHED_STATUSES.includes(c.status)).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Campaigns & Broadcast Automation</h1>
          <p className="text-xs text-gray-500 mt-1">
            Trigger Flow Builder automations, instant template broadcasts, and scheduled drip sequences
          </p>
        </div>

        {canManage && (
          <Link to="/campaigns/new">
            <Button variant="primary" size="sm" icon={<Plus className="w-4 h-4" />}>
              Create Campaign
            </Button>
          </Link>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
          </div>
          <p className="text-2xl font-bold">{draftCount}</p>
          <p className="text-xs text-blue-100 mt-0.5">Ready / Draft Campaigns</p>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Send className="w-5 h-5 text-white" />
            </div>
          </div>
          <p className="text-2xl font-bold">{sendingCount}</p>
          <p className="text-xs text-amber-100 mt-0.5">Currently Sending</p>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
          </div>
          <p className="text-2xl font-bold">{finishedCount}</p>
          <p className="text-xs text-emerald-100 mt-0.5">Finished Campaigns</p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Type:</span>
            {(['all', 'flow', 'broadcast', 'drip'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={cn(
                  'px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors',
                  filterType === type
                    ? 'bg-primary-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {type === 'all' ? 'All Types' : type === 'flow' ? 'Flow Builder' : type}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:ml-auto">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Status:</span>
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={cn(
                  'px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors',
                  filterStatus === status
                    ? 'bg-primary-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {status.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Campaigns List */}
      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <Card className="text-center py-16">
          <Megaphone className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <h3 className="text-base font-bold text-gray-900">No campaigns found</h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto mt-1 mb-6">
            {filterType !== 'all' || filterStatus !== 'all'
              ? 'Try adjusting your filters to see more campaigns'
              : 'Create your first Flow Builder automation or broadcast to engage your audience'}
          </p>
          {filterType === 'all' && filterStatus === 'all' && (
            <Link to="/campaigns/new">
              <Button variant="primary" size="md" icon={<Plus className="w-4 h-4" />}>
                Create First Campaign
              </Button>
            </Link>
          )}
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredCampaigns.map((campaign) => {
            const totalRecipients = campaign.total_recipients || campaign.totalRecipients || 0;
            // Everything the provider accepted (sent, delivered, read, or a finished drip)
            const sentCount =
              (campaign.sent_count || campaign.sentCount || 0) +
              (campaign.delivered_count || campaign.deliveredCount || 0) +
              (campaign.read_count || campaign.readCount || 0) +
              (campaign.completed_count || campaign.completedCount || 0);
            const failedCount = campaign.failed_count || campaign.failedCount || 0;
            const progressPercent = totalRecipients > 0 ? (sentCount / totalRecipients) * 100 : 0;
            const def: any = campaign.definition || {};

            return (
              <Card key={campaign.id} hover className="p-5 space-y-4">
                {/* Campaign Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div
                      className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-xs',
                        campaign.type === 'flow'
                          ? 'bg-emerald-100 text-emerald-700'
                          : campaign.type === 'broadcast'
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-purple-100 text-purple-600'
                      )}
                    >
                      {campaign.type === 'flow' ? (
                        <GitBranch className="w-6 h-6" />
                      ) : campaign.type === 'broadcast' ? (
                        <Zap className="w-6 h-6" />
                      ) : (
                        <Repeat className="w-6 h-6" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <Link
                          to={`/campaigns/${campaign.id}`}
                          className="text-sm font-bold text-gray-900 hover:text-primary-600 transition-colors"
                        >
                          {campaign.name}
                        </Link>
                        <Badge
                          variant={
                            campaign.status === 'completed'
                              ? 'success'
                              : campaign.status === 'sending' ||
                                campaign.status === 'paused' ||
                                campaign.status === 'partially_failed' ||
                                campaign.status === 'failed'
                              ? 'warning'
                              : 'secondary'
                          }
                          size="sm"
                          className="capitalize"
                        >
                          {campaign.status.replace('_', ' ')}
                        </Badge>
                        <Badge
                          variant={
                            campaign.type === 'flow'
                              ? 'success'
                              : campaign.type === 'broadcast'
                              ? 'primary'
                              : 'purple'
                          }
                          size="sm"
                          className="capitalize"
                        >
                          {campaign.type === 'flow' ? 'Flow Builder' : campaign.type}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-4 text-[11px] text-gray-500 mt-2 flex-wrap">
                        <div className="flex items-center gap-1 font-medium">
                          <Users className="w-3.5 h-3.5 text-gray-400" />
                          <span>
                            {sentCount} / {totalRecipients} recipients
                            {failedCount > 0 && <span className="text-amber-700 font-medium"> • {failedCount} not delivered</span>}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          <span>Created {formatDateTime(campaign.created_at || campaign.createdAt || '')}</span>
                        </div>
                        {def.tags && def.tags.length > 0 && (
                          <div className="flex items-center gap-1">
                            <TagIcon className="w-3 h-3 text-gray-400" />
                            <span className="text-[10px] text-gray-600">
                              Tags: {def.tags.map((t: string) => `#${t}`).join(', ')}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Progress Bar */}
                      {totalRecipients > 0 && campaign.status !== 'draft' && (
                        <div className="mt-3 max-w-md">
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={cn(
                                'h-full transition-all duration-300',
                                campaign.status === 'completed'
                                  ? 'bg-emerald-500'
                                  : campaign.status === 'failed'
                                  ? 'bg-amber-500'
                                  : campaign.status === 'partially_failed'
                                  ? 'bg-amber-500'
                                  : 'bg-gradient-to-r from-primary-500 to-primary-600'
                              )}
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                          <p className="text-[10px] text-gray-500 mt-1">{Math.round(progressPercent)}% accepted by provider</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 sm:ml-4">
                    <Link to={`/campaigns/${campaign.id}`}>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<BarChart3 className="w-3.5 h-3.5 text-primary-600" />}
                      >
                        Analytics
                      </Button>
                    </Link>
                    {canManage && campaign.status === 'draft' && (
                      <Button
                        variant="primary"
                        size="sm"
                        isLoading={sendingId === campaign.id}
                        onClick={() => handleSendCampaign(campaign)}
                        icon={<Send className="w-3.5 h-3.5" />}
                      >
                        {campaign.type === 'drip' ? 'Start Drip' : 'Send Now'}
                      </Button>
                    )}
                    {canManage && (
                      <button
                        onClick={() => handleDeleteCampaign(campaign.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete Campaign"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Campaign Details Preview */}
                <div className="p-3 rounded-xl bg-gray-50/80 border border-gray-100">
                  {campaign.type === 'flow' ? (
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-emerald-900">
                        <Layers className="w-4 h-4 text-emerald-600" />
                        <span>
                          Flow ID: <code className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-emerald-200">{def.flowId || 'N/A'}</code>
                        </span>
                      </div>
                      {def.flowId && (
                        <Link
                          to={`/flows/${def.flowId}`}
                          className="text-primary-600 hover:underline font-semibold text-xs"
                        >
                          View Flow Graph →
                        </Link>
                      )}
                    </div>
                  ) : campaign.type === 'broadcast' ? (
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Message Content</p>
                      <p className="text-xs text-gray-700 leading-relaxed line-clamp-2">
                        {def.templateName ? `Template: ${def.templateName}` : def.text || campaign.message || 'No text defined'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Drip Sequence Steps</p>
                      <div className="space-y-1">
                        {(def.steps || campaign.steps || []).slice(0, 2).map((step: DripStep, idx: number) => (
                          <div key={idx} className="flex items-center gap-2 text-xs text-gray-700">
                            <Badge variant="outline" size="sm">
                              Step {idx + 1}
                            </Badge>
                            <span className="line-clamp-1 flex-1">{describeDripStep(step)}</span>
                            <span className="text-[10px] text-gray-400 font-mono">+{step.delayHours || 0}h</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
