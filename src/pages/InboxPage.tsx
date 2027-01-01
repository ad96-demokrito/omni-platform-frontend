import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  MessageSquare,
  Search,
  Send,
  User,
  Radio,
  Check,
  CheckCheck,
  AlertCircle,
  Plus,
  ChevronLeft,
  RefreshCw,
  Phone,
  FileText,
  Download,
  Music,
  ExternalLink,
  ShoppingBag,
  X,
  Sparkles,
  Brain,
  Wand2,
  Zap,
  CheckCircle2,
  ListChecks,
  CornerDownLeft,
  Copy,
  Paperclip,
  Clock,
  AlertTriangle,
  FileCheck,
  Globe,
  MessageCircle,
  Bot,
  PanelRightClose,
} from 'lucide-react';
import {
  conversationsApi,
  contactsApi,
  dealsApi,
  ordersApi,
  aiCopilotApi,
  channelsApi,
  teamApi,
  teamsApi,
} from '../api';
import { useWebSocket } from '../hooks/useWebSocket';
import { useRefreshWhenOffline } from '../hooks/useRefreshWhenOffline';
import { useOlderMessages } from '../hooks/useOlderMessages';
import { MESSAGE_PAGE_SIZE, mergeNewestPage } from '../utils/message-pages';
import { useDealMoney } from '../hooks/useDealMoney';
import type {
  Conversation,
  ConversationListParams,
  ConversationStatus,
  Team,
  TeamMember,
  Message,
  Contact,
  Deal,
  Order,
  ReplySuggestion,
  ConversationSummary,
  IntentClassification,
  WhatsAppTemplate,
} from '../types';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Spinner } from '../components/common/Tabs';
import { Modal } from '../components/common/Modal';
import { DeliveryFailureNote } from '../components/common/DeliveryFailureNote';
import { MessageStatusTicks } from '../components/chat/MessageStatusTicks';
import { ConversationActions } from '../components/inbox/ConversationActions';
import { HandoffBanner } from '../components/inbox/HandoffBanner';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/common/Input';
import { formatDateTime, formatRelativeTime, cn } from '../lib/utils';
import { formatMoney } from '../utils/money';
import { WhatsAppTemplateCard } from '../components/chat/WhatsAppTemplateCard';
import { WhatsAppText } from '../components/common/WhatsAppText';
import { registerChannelTemplates } from '../utils/whatsapp-templates';
import {
  createTemplateDraft,
  getFillableHeader,
  getTemplateDraftError,
  templateKey,
  toTemplateMessage,
  type TemplateDraft,
} from '../utils/template-message';
import { fillFromSetup, hasUsableSetup } from '../utils/template-setup';
import { TemplateValues } from '../components/campaigns/TemplateValues';
import { isTemplateSendable } from '../lib/whatsapp-health';
import { MEDIA_ACCEPT, validateMediaFile } from '../utils/media-limits';
import { channelLabel } from '../utils/channel-label';
import { TemplateMediaUploader } from '../components/common/TemplateMediaUploader';
import { TemplateButtonValueFields } from '../components/common/TemplateButtonValueFields';
import { CarouselSendEditor } from '../components/common/CarouselSendEditor';
import { getCarouselComponent } from '../utils/carousel-template';

/** Channel name for a conversation; webchat gets its short widget code, e.g. "Website Live Chat (ad96)". */
const conversationChannelLabel = (
  conv: Pick<Conversation, 'channelId' | 'channelType' | 'channelDisplayName'>
): string =>
  channelLabel({ id: conv.channelId, type: conv.channelType, name: conv.channelDisplayName });

export const InboxPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedConvId = searchParams.get('id');

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [contact, setContact] = useState<Contact | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const [filterStatus, setFilterStatus] = useState<'all' | ConversationStatus>('all');
  // Agents open on their own chats; owners and admins start from the whole workspace. Everyone can
  // still switch to Everyone / Unassigned, so nobody loses access to a chat.
  const [scopeFilter, setScopeFilter] = useState<'everyone' | 'mine' | 'unassigned'>(
    user?.role === 'agent' ? 'mine' : 'everyone'
  );
  const [teamFilter, setTeamFilter] = useState<string>('all');
  const [assignees, setAssignees] = useState<TeamMember[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [messageText, setMessageText] = useState('');

  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const isSendingRef = useRef(false);

  // Smart Reply suggestions & AI Copilot drawer state
  const [replySuggestions, setReplySuggestions] = useState<ReplySuggestion[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const [rightPaneTab, setRightPaneTab] = useState<'crm' | 'copilot'>('crm');
  const [copilotTab, setCopilotTab] = useState<'summary' | 'rephrase' | 'classify'>('summary');

  // AI Summary State
  const [conversationSummary, setConversationSummary] = useState<ConversationSummary | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  // AI Rephrase State
  const [rephraseInput, setRephraseInput] = useState('');
  const [rephraseTone, setRephraseTone] = useState<'professional' | 'friendly' | 'concise' | 'bullet_points' | 'sales_pitch'>('professional');
  const [rephraseResult, setRephraseResult] = useState<string | null>(null);
  const [isRephrasing, setIsRephrasing] = useState(false);

  // AI Intent Classifier State
  const [classifyText, setClassifyText] = useState('');
  const [intentClassification, setIntentClassification] = useState<IntentClassification | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);

  // Media preview modal / lightbox
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // WhatsApp 24-Hour Customer Care Session Window Countdown State
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState<number | null>(null);

  // Media Attachment Upload Modal State
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Collapsible Deals & AI Copilot Right Panel State (Default collapsed on laptop/smaller screens < 1440px)
  const [isRightPanelCollapsed, setIsRightPanelCollapsed] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('omni_inbox_right_panel_collapsed');
      if (saved !== null) return saved === 'true';
    } catch {}
    return typeof window !== 'undefined' ? window.innerWidth < 1440 : true;
  });

  const toggleRightPanel = (tab?: 'crm' | 'copilot') => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      if (tab) setRightPaneTab(tab);
      setIsMobileDrawerOpen(true);
      return;
    }
    if (tab) {
      setRightPaneTab(tab);
      if (!isRightPanelCollapsed && rightPaneTab === tab) {
        setIsRightPanelCollapsed(true);
        try { localStorage.setItem('omni_inbox_right_panel_collapsed', 'true'); } catch {}
      } else {
        setIsRightPanelCollapsed(false);
        try { localStorage.setItem('omni_inbox_right_panel_collapsed', 'false'); } catch {}
      }
    } else {
      setIsRightPanelCollapsed((prev) => {
        const next = !prev;
        try { localStorage.setItem('omni_inbox_right_panel_collapsed', String(next)); } catch {}
        return next;
      });
    }
  };

  const [selectedMediaFile, setSelectedMediaFile] = useState<File | null>(null);
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string | null>(null);
  const [mediaCaption, setMediaCaption] = useState('');
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // WhatsApp Quick Template Modal State
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [channelTemplates, setChannelTemplates] = useState<WhatsAppTemplate[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [templateDraft, setTemplateDraft] = useState<TemplateDraft | null>(null);
  const [isLoadingValues, setIsLoadingValues] = useState(false);
  /** Counts choices, so that values loaded for an earlier choice are dropped. */
  const templateChoiceRef = useRef(0);
  const [isSendingTemplate, setIsSendingTemplate] = useState(false);

  // Modals
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [newDealTitle, setNewDealTitle] = useState('');
  const [newDealValue, setNewDealValue] = useState(''); // smallest currency unit
  const { formatDealValue, dealValueField } = useDealMoney();
  const [newDealStage, setNewDealStage] = useState('Lead');
  const [isResumingBot, setIsResumingBot] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  // True while the agent is reading the latest messages; false once they scroll up to read history
  const stickToBottomRef = useRef(true);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const { showToast } = useToast();
  const canWorkConversations = user?.role === 'owner' || user?.role === 'admin' || user?.role === 'agent';
  // "My Teams" only makes sense for someone who is in at least one team.
  const belongsToATeam = !!user && teams.some((team) => team.memberIds.includes(user.id));

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = Math.abs(e.changedTouches[0].clientY - touchStartYRef.current);

    // Swipe right from left edge (> 70px horizontal swipe, started within 90px of left edge, minimal vertical movement)
    if (touchStartXRef.current < 90 && deltaX > 70 && deltaY < 60) {
      handleBackToList();
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  const handleBackToList = () => {
    setSearchParams({});
    setActiveConversation(null);
    setIsMobileDrawerOpen(false);
  };

  const selectedTemplate = templateDraft?.template ?? null;
  const selectedHeaderType = selectedTemplate ? getFillableHeader(selectedTemplate) : null;

  const getMediaUrl = (msg: Message): string | null => {
    const isUsableUrl = (url?: string): url is string =>
      !!url && (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/api/'));

    // The server links every stored file with a signed URL, so no login token has to ride in the URL.
    if (isUsableUrl(msg.mediaUrl)) return msg.mediaUrl;

    if (isUsableUrl(msg.content?.mediaUrl)) return msg.content.mediaUrl;
    return null;
  };

  const stopStickingToBottom = useCallback(() => {
    stickToBottomRef.current = false;
  }, []);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const { hasOlder, isLoadingOlder, hasFailed: olderFailed, loadOlder, startFrom } = useOlderMessages({
    conversationId: selectedConvId,
    messages,
    setMessages,
    feedRef: messagesContainerRef,
    onBeforeAdd: stopStickingToBottom,
  });

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const feed = messagesContainerRef.current;
    if (!feed) return;
    feed.scrollTo({ top: feed.scrollHeight, behavior });
  };

  const handleMessagesScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const feed = e.currentTarget;
    stickToBottomRef.current = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 120;
    if (feed.scrollTop < 100 && hasOlder && !olderFailed && !stickToBottomRef.current) void loadOlder();
  };

  // Images, videos and audio change the feed height after they load; stay on the latest message
  const handleMessagesMediaLoad = () => {
    if (stickToBottomRef.current) scrollToBottom('auto');
  };

  // Server-side list filters: status tab, Mine / Unassigned, and team
  const listParams = useMemo<ConversationListParams>(
    () => ({
      status: filterStatus === 'all' ? undefined : filterStatus,
      assignedTo: scopeFilter === 'mine' ? 'me' : scopeFilter === 'unassigned' ? 'unassigned' : undefined,
      teamId: teamFilter === 'all' ? undefined : teamFilter,
    }),
    [filterStatus, scopeFilter, teamFilter]
  );

  // Latest values for realtime handlers, which outlive a render
  const listParamsRef = useRef(listParams);
  listParamsRef.current = listParams;
  const conversationsRef = useRef<Conversation[]>([]);
  conversationsRef.current = conversations;

  // Re-reads the list without the loading spinner (after an action or a realtime change)
  const refreshConversations = useCallback(async () => {
    try {
      setConversations(await conversationsApi.list(listParamsRef.current));
    } catch {
      // Non-fatal: the next live event, or the poll while disconnected, retries
    }
  }, []);

  // Close/assign changed the open conversation: refresh the list and the conversation itself,
  // because a status/assignee filter may now hide it from the list.
  const handleConversationChanged = async () => {
    await refreshConversations();
    if (!selectedConvId) return;
    try {
      setActiveConversation(await conversationsApi.get(selectedConvId));
    } catch {
      // Non-fatal: the next realtime update or poll refreshes it
    }
  };

  // Agents and teams for the assign menus
  useEffect(() => {
    teamApi
      .list()
      .then((members) =>
        setAssignees(members.filter((m) => m.status === 'active' && m.role !== 'viewer'))
      )
      .catch(() => showToast('Could not load team members for assignment', 'error'));
    teamsApi
      .list()
      .then(setTeams)
      .catch(() => showToast('Could not load support teams', 'error'));
  }, []);

  // Load conversations list
  const loadConversations = async () => {
    setIsLoadingList(true);
    try {
      const data = await conversationsApi.list(listParams);
      setConversations(data);

      if (data.length > 0 && !selectedConvId && typeof window !== 'undefined' && window.innerWidth >= 768) {
        setSearchParams({ id: data[0].id });
      }
    } catch (err) {
      showToast('Failed to load conversations', 'error');
    } finally {
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, [listParams]);

  // Keep active conversation updated from list when conversations list refreshes
  useEffect(() => {
    if (selectedConvId && conversations.length > 0) {
      const conv = conversations.find((c) => c.id === selectedConvId);
      if (conv) setActiveConversation(conv);
    }
  }, [selectedConvId, conversations]);

  // Load messages & contact when selectedConvId changes
  useEffect(() => {
    if (!selectedConvId) {
      setActiveConversation(null);
      setMessages([]);
      return;
    }

    // Switching chats must never leave the previous chat's contact/deals/orders in the details panel
    // (the panel shows `contact.name` before the conversation's own name), and a slow response for
    // the chat we just left must not overwrite the one we are on.
    let cancelled = false;
    setMessages([]);
    setContact(null);
    setDeals([]);
    setOrders([]);

    const loadMessagesAndContact = async () => {
      stickToBottomRef.current = true;
      setIsLoadingMessages(true);
      try {
        const msgs = await conversationsApi.getMessages(selectedConvId, { limit: MESSAGE_PAGE_SIZE });
        if (cancelled) return;
        setMessages(msgs);
        startFrom(msgs);
        // The chat must not wait for the contact/deals/orders requests below (three more round trips)
        setIsLoadingMessages(false);

        // Load contact details, deals & orders
        // The list is still empty when the page was opened with a link to this chat
        const currentConv =
          conversationsRef.current.find((c) => c.id === selectedConvId) ??
          (await conversationsApi.get(selectedConvId));
        if (cancelled) return;
        // A linked chat can be outside the current filter (agents start on Mine), so the list never sets it
        setActiveConversation((open) => (open?.id === selectedConvId ? open : currentConv));
        if (currentConv?.contactId) {
          // Look the contact up by its number: the plain list only holds the newest 100 contacts,
          // so an older contact (or a new one on a busy account) would never be found.
          const contactList = await contactsApi.list(
            100,
            0,
            currentConv.contactExternalId ? { search: currentConv.contactExternalId } : {}
          );
          const currentContact = contactList.find((c) => c.id === currentConv.contactId);
          if (currentContact && !cancelled) setContact(currentContact);

          const contactDeals = await dealsApi.list({ contactId: currentConv.contactId });
          if (!cancelled) setDeals(contactDeals);

          try {
            const ordersRes = await ordersApi.list({ contactId: currentConv.contactId });
            if (!cancelled) setOrders(ordersRes.orders || []);
          } catch {
            if (!cancelled) setOrders([]);
          }
        } else {
          setDeals([]);
          setOrders([]);
        }
      } catch (err) {
        if (!cancelled) showToast('Failed to load messages', 'error');
      } finally {
        // The chat we left must not end the spinner of the one we are on
        if (!cancelled) setIsLoadingMessages(false);
      }
    };

    loadMessagesAndContact();
    return () => {
      cancelled = true;
    };
  }, [selectedConvId]);

  // Scroll once the messages are actually rendered. A fixed timer fires too early on a real network,
  // while the feed still shows the spinner, and leaves the chat at the top.
  useLayoutEffect(() => {
    if (isLoadingMessages) return;
    if (stickToBottomRef.current) scrollToBottom('auto');
  }, [messages, isLoadingMessages, selectedConvId]);

  // Fetch Smart Reply suggestions for active conversation
  const suggestionsForRef = useRef<string | null>(null);
  const fetchSmartReplies = async ({ isAutomatic = false } = {}) => {
    if (!selectedConvId) return;
    suggestionsForRef.current = selectedConvId;
    setIsLoadingSuggestions(true);
    try {
      const res = await aiCopilotApi.suggestReplies({ conversationId: selectedConvId });
      if (suggestionsForRef.current === selectedConvId) setReplySuggestions(res.suggestions || []);
    } catch (err) {
      // Opening a chat must not show an error for something nobody asked for
      if (!isAutomatic) showToast(err instanceof Error ? err.message : 'Failed to get suggestions', 'error');
    } finally {
      if (suggestionsForRef.current === selectedConvId) setIsLoadingSuggestions(false);
    }
  };

  // Auto-fetch suggestions when switching conversations
  useEffect(() => {
    // Suggestions are written for one customer, so they never stay for the next chat
    setReplySuggestions([]);
    suggestionsForRef.current = null;
    setIsLoadingSuggestions(false);
    if (selectedConvId) {
      setConversationSummary(null);
      setIntentClassification(null);
      setRephraseResult(null);
      // Every request is paid for, so none is made for people who do not see the suggestions
      if (canWorkConversations && showSuggestions) void fetchSmartReplies({ isAutomatic: true });
    }
  }, [selectedConvId]);

  // Generate 1-click conversation summary
  const handleGenerateSummary = async () => {
    if (!selectedConvId) return;
    setIsLoadingSummary(true);
    try {
      const res = await aiCopilotApi.summarizeConversation({ conversationId: selectedConvId });
      setConversationSummary(res);
      showToast('Conversation summary generated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to generate summary', 'error');
    } finally {
      setIsLoadingSummary(false);
    }
  };

  // Rephrase message tone
  const handleRephraseMessage = async () => {
    const textToRephrase = rephraseInput.trim() || messageText.trim();
    if (!textToRephrase) {
      showToast('Please enter text to rephrase', 'error');
      return;
    }
    setIsRephrasing(true);
    try {
      const res = await aiCopilotApi.rephraseMessage({
        text: textToRephrase,
        tone: rephraseTone,
      });
      setRephraseResult(res.rephrased);
      showToast('Draft rephrased successfully', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to rephrase text', 'error');
    } finally {
      setIsRephrasing(false);
    }
  };

  // Classify message intent & urgency
  const handleClassifyIntent = async (customText?: string) => {
    const textToClassify = customText || classifyText.trim() || messages.slice().reverse().find(m => m.direction === 'inbound')?.text || '';
    if (!textToClassify) {
      showToast('No customer message found to classify', 'error');
      return;
    }
    setIsClassifying(true);
    try {
      const res = await aiCopilotApi.classifyIntent({ text: textToClassify });
      setIntentClassification(res);
      setClassifyText(textToClassify);
      showToast('Message classified', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to classify message', 'error');
    } finally {
      setIsClassifying(false);
    }
  };

  // Realtime WebSocket integration
  const { isConnected, status: wsStatus, on: onRealtimeEvent } = useWebSocket();

  // Listen for realtime message and conversation events
  useEffect(() => {
    // 1. New incoming/outgoing messages
    const unbindNewMsg = onRealtimeEvent<Message>('message:new', (evt) => {
      const msg = evt.data;
      if (!msg) return;

      const convId = msg.conversationId || (msg as any).conversation_id;

      // If active conversation matches, append message
      if (convId === selectedConvId) {
        setMessages((prev) => {
          const incId = msg.id || (msg as any)._id;
          if (prev.some((m) => (m.id && m.id === incId) || ((m as any)._id && (m as any)._id === incId))) {
            return prev;
          }
          return [...prev, msg];
        });
        setTimeout(scrollToBottom, 50);

        if (msg.direction === 'inbound') {
          const inTime = msg.sentAt || msg.createdAt || (msg as any).sent_at || (msg as any).created_at || new Date().toISOString();
          setActiveConversation((prev) => (prev ? {
            ...prev,
            lastInboundAt: inTime,
            last_inbound_at: inTime,
          } : null));
        }
      }

      // Update conversations list preview
      setConversations((prev) => {
        const found = prev.find((c) => c.id === convId);
        if (found) {
          const msgTime = msg.sentAt || msg.createdAt || (msg as any).sent_at || (msg as any).created_at || new Date().toISOString();
          const updated = {
            ...found,
            lastMessageText: msg.preview || msg.text || (msg as any).last_message_text || 'New message',
            lastMessageAt: msgTime,
            ...(msg.direction === 'inbound' ? {
              lastInboundAt: msgTime,
              last_inbound_at: msgTime,
            } : {}),
          };
          return [updated, ...prev.filter((c) => c.id !== convId)];
        } else {
          // New conversation arrived from a customer — reload conversation list
          refreshConversations();
          return prev;
        }
      });
    });

    // 2. Message delivery status changes (sent, delivered, read, failed)
    const unbindMsgStatus = onRealtimeEvent<{
      id?: string;
      messageId?: string;
      status: any;
      errorCode?: string;
      errorMessage?: string;
      error_code?: string;
      error_message?: string;
    }>('message:status', (evt) => {
      const statusData = evt.data;
      const targetId = statusData?.id || statusData?.messageId;
      if (!targetId) return;

      setMessages((prev) =>
        prev.map((m) =>
          (m.id === targetId || m._id === targetId)
            ? {
                ...m,
                status: statusData.status,
                errorCode: statusData.errorCode || statusData.error_code || m.errorCode,
                errorMessage: statusData.errorMessage || statusData.error_message || m.errorMessage,
                error_code: statusData.errorCode || statusData.error_code || m.error_code,
                error_message: statusData.errorMessage || statusData.error_message || m.error_message,
              }
            : m
        )
      );
    });

    // 3. Conversation updates (status changes, assignment)
    const unbindConvUpdate = onRealtimeEvent<Conversation>('conversation:update', (evt) => {
      const conv = evt.data;
      if (!conv?.id) return;

      // A status/assignment change can move the conversation in or out of a filtered tab
      const before = conversationsRef.current.find((c) => c.id === conv.id);
      const placementChanged =
        !before ||
        before.status !== conv.status ||
        (before.assignedAgentUserId ?? null) !== (conv.assignedAgentUserId ?? null) ||
        (before.assignedTeamId ?? null) !== (conv.assignedTeamId ?? null);
      if (placementChanged && Object.values(listParamsRef.current).some(Boolean)) {
        refreshConversations();
      }

      setConversations((prev) =>
        prev.map((c) => (c.id === conv.id ? { ...c, ...conv } : c))
      );
      if (selectedConvId === conv.id) {
        setActiveConversation((prev) => (prev ? { ...prev, ...conv } : null));
      }
    });

    return () => {
      unbindNewMsg();
      unbindMsgStatus();
      unbindConvUpdate();
    };
  }, [selectedConvId, onRealtimeEvent, refreshConversations]);

  const refreshInbox = useCallback(
    async (isCurrent: () => boolean) => {
      await refreshConversations();
      if (!selectedConvId || isSendingRef.current) return;
      try {
        const msgs = await conversationsApi.getMessages(selectedConvId, { limit: MESSAGE_PAGE_SIZE });
        if (!isCurrent()) return;
        if (mergeNewestPage(messagesRef.current, msgs) === null) startFrom(msgs);
        setMessages((prev) => {
          const next = mergeNewestPage(prev, msgs) ?? msgs;
          return JSON.stringify(next) === JSON.stringify(prev) ? prev : next;
        });
      } catch {
        // Non-fatal: the next poll retries
      }
    },
    [selectedConvId, refreshConversations, startFrom]
  );
  useRefreshWhenOffline(isConnected, refreshInbox);

  // Helper to format countdown seconds into HH:MM:SS
  const formatCountdown = (secs: number | null) => {
    if (secs === null) return null;
    if (secs <= 0) return '00:00:00';
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    const seconds = secs % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // A template message carries its own wording. Messages sent before that was stored need the template
  // list: load it once per channel as soon as the open conversation holds such a message.
  const [loadedTemplatesChannelId, setLoadedTemplatesChannelId] = useState<string | null>(null);
  const needsTemplateList = messages.some((m) => m.type === 'template' && !m.content?.template);
  const activeChannelId: string | undefined =
    activeConversation?.channelId || (activeConversation as any)?.channel_id;
  const activeChannelType: string | undefined =
    activeConversation?.channelType || (activeConversation as any)?.channel_type;

  useEffect(() => {
    if (!needsTemplateList || !activeChannelId || activeChannelType !== 'whatsapp') return;
    if (loadedTemplatesChannelId === activeChannelId) return;

    let cancelled = false;
    channelsApi
      .getTemplates(activeChannelId)
      .then((templates) => {
        registerChannelTemplates(activeChannelId, templates);
        // Changing state re-renders the template bubbles, which read the registry.
        if (!cancelled) setLoadedTemplatesChannelId(activeChannelId);
      })
      .catch((err) => {
        console.warn('[InboxPage] Could not load templates to render template messages:', err);
      });
    return () => {
      cancelled = true;
    };
  }, [needsTemplateList, activeChannelId, activeChannelType, loadedTemplatesChannelId]);

  // Real-time calculation and tick of 24h WhatsApp session window
  useEffect(() => {
    if (!activeConversation) {
      setSessionSecondsLeft(null);
      return;
    }

    const channelType = activeConversation.channelType || (activeConversation as any).channel_type;
    if (channelType !== 'whatsapp') {
      setSessionSecondsLeft(null); // non-WhatsApp channels have no 24h limit
      return;
    }

    const calculateRemaining = () => {
      let lastInboundTimeMs: number | null = null;

      const convInbound = activeConversation.lastInboundAt || (activeConversation as any).last_inbound_at;
      if (convInbound) {
        const t = new Date(convInbound).getTime();
        if (!isNaN(t) && t > 0) {
          lastInboundTimeMs = t;
        }
      }

      // Check messages array to ensure latest inbound customer message is reflected
      const latestInboundMsg = [...messages].reverse().find(
        (m) => m.direction === 'inbound' || (m as any).senderType === 'customer'
      );
      if (latestInboundMsg) {
        const msgTime =
          latestInboundMsg.sentAt ||
          latestInboundMsg.createdAt ||
          (latestInboundMsg as any).sent_at ||
          (latestInboundMsg as any).created_at;
        if (msgTime) {
          const mt = new Date(msgTime).getTime();
          if (!isNaN(mt) && mt > 0) {
            if (lastInboundTimeMs === null || mt > lastInboundTimeMs) {
              lastInboundTimeMs = mt;
            }
          }
        }
      }

      if (lastInboundTimeMs === null) {
        return 0;
      }

      const expiresTime = lastInboundTimeMs + 24 * 60 * 60 * 1000;
      const now = Date.now();
      return Math.max(0, Math.floor((expiresTime - now) / 1000));
    };

    setSessionSecondsLeft(calculateRemaining());

    const timer = setInterval(() => {
      setSessionSecondsLeft(calculateRemaining());
    }, 1000);

    return () => clearInterval(timer);
  }, [activeConversation, messages]);

  // Media URLs the browser failed to load, so the bubble can offer an "Open" link instead of a blank.
  const [failedMediaUrls, setFailedMediaUrls] = useState<Record<string, true>>({});
  const markMediaFailed = (url: string) =>
    setFailedMediaUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));

  // Free the browser's copy of the preview image whenever it is replaced, cleared, or the page unmounts.
  useEffect(() => {
    if (!mediaPreviewUrl) return;
    return () => URL.revokeObjectURL(mediaPreviewUrl);
  }, [mediaPreviewUrl]);

  // Media attachment handlers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Type and per-kind size limits (same rules the server enforces for WhatsApp)
    const problem = validateMediaFile(file);
    if (problem) {
      showToast(problem, 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSelectedMediaFile(file);
    if (file.type.startsWith('image/')) {
      setMediaPreviewUrl(URL.createObjectURL(file));
    } else {
      setMediaPreviewUrl(null);
    }
    setMediaCaption('');
    setIsMediaModalOpen(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSendMedia = async () => {
    if (!selectedConvId || !selectedMediaFile) return;

    setIsUploadingMedia(true);
    const formData = new FormData();
    formData.append('file', selectedMediaFile);
    if (mediaCaption.trim()) {
      formData.append('caption', mediaCaption.trim());
    }

    try {
      const sentMsg = await conversationsApi.sendMedia(selectedConvId, formData);
      setMessages((prev) => {
        const targetId = sentMsg.id || (sentMsg as any)._id;
        if (prev.some((m) => (m.id && m.id === targetId) || ((m as any)._id && (m as any)._id === targetId))) {
          return prev;
        }
        return [...prev, sentMsg];
      });
      setConversations((prev) =>
        prev.map((c) =>
          c.id === selectedConvId
            ? {
                ...c,
                lastMessageText: mediaCaption.trim() ? `[Media] ${mediaCaption.trim()}` : `[Media: ${selectedMediaFile.name}]`,
                lastMessageAt: new Date().toISOString(),
              }
            : c
        )
      );
      setTimeout(scrollToBottom, 50);
      setIsMediaModalOpen(false);
      setSelectedMediaFile(null);
      setMediaPreviewUrl(null);
      setMediaCaption('');
      showToast('Media sent successfully', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send media', 'error');
    } finally {
      setIsUploadingMedia(false);
    }
  };

  // WhatsApp Quick Template Selector & Dispatch Handlers
  const openTemplateModal = async () => {
    if (!activeConversation) return;
    const channelId = activeConversation.channelId || (activeConversation as any).channel_id;

    setIsTemplateModalOpen(true);
    setIsLoadingTemplates(true);
    setTemplateDraft(null);
    templateChoiceRef.current++; // values still loading belong to the previous choice

    try {
      if (channelId) {
        const templates = await channelsApi.getTemplates(channelId);
        registerChannelTemplates(channelId, templates);
        const sendable = templates.filter(isTemplateSendable);
        setChannelTemplates(sendable);
        if (sendable.length > 0) void handleSelectTemplate(sendable[0]);
      } else {
        setChannelTemplates([]);
      }
    } catch (err) {
      console.warn('[InboxPage] Failed to fetch channel templates:', err);
      setChannelTemplates([]);
    } finally {
      setIsLoadingTemplates(false);
    }
  };

  const handleSelectTemplate = async (tpl: WhatsAppTemplate) => {
    const choice = ++templateChoiceRef.current;
    const empty = createTemplateDraft(tpl);
    const contactName = activeConversation?.contactName || contact?.name || '';
    setTemplateDraft({ ...empty, params: { ...empty.params, ...('1' in empty.params && { '1': contactName }) } });
    setIsLoadingValues(false);
    if (!selectedConvId || !hasUsableSetup(tpl)) return;

    setIsLoadingValues(true);
    try {
      const { values } = await conversationsApi.getTemplateValues(selectedConvId, tpl);
      if (choice !== templateChoiceRef.current || !values) return;
      const filled = fillFromSetup(tpl, values);
      // A value this contact does not have is asked for; the rest stays filled in.
      setTemplateDraft({ ...filled, usesSetup: getTemplateDraftError(filled) === null });
    } catch (err) {
      if (choice === templateChoiceRef.current) {
        showToast(err instanceof Error ? err.message : "Could not load the template's values", 'error');
      }
    } finally {
      if (choice === templateChoiceRef.current) setIsLoadingValues(false);
    }
  };

  const handleSendTemplate = async () => {
    if (!selectedConvId || !templateDraft || !selectedTemplate) return;
    const valueError = getTemplateDraftError(templateDraft);
    if (valueError) {
      showToast(valueError, 'error');
      return;
    }

    setIsSendingTemplate(true);

    try {
      const { name: templateName, language: templateLanguage, params: templateParams, ...content } = toTemplateMessage(templateDraft);
      const sentMsg = await conversationsApi.sendTemplate(selectedConvId, {
        templateName,
        templateLanguage,
        templateParams,
        ...content,
      });

      setMessages((prev) => {
        const targetId = sentMsg.id || (sentMsg as any)._id;
        if (prev.some((m) => (m.id && m.id === targetId) || ((m as any)._id && (m as any)._id === targetId))) {
          return prev;
        }
        return [...prev, sentMsg];
      });
      setConversations((prev) =>
        prev.map((c) =>
          c.id === selectedConvId
            ? {
                ...c,
                lastMessageText: sentMsg.preview || `[Template: ${selectedTemplate.name}]`,
                lastMessageAt: new Date().toISOString(),
              }
            : c
        )
      );
      setTimeout(scrollToBottom, 50);
      setIsTemplateModalOpen(false);
      setTemplateDraft(null);
      showToast(`Template "${selectedTemplate.name}" sent successfully`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send template', 'error');
    } finally {
      setIsSendingTemplate(false);
    }
  };

  // Send message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSendingRef.current || !messageText.trim() || !selectedConvId) return;

    const textToSend = messageText.trim();
    isSendingRef.current = true;
    setIsSending(true);
    setMessageText('');

    try {
      const sentMsg = await conversationsApi.sendMessage(selectedConvId, textToSend);
      setMessages((prev) => {
        const targetId = sentMsg.id || (sentMsg as any)._id;
        if (prev.some((m) => (m.id && m.id === targetId) || ((m as any)._id && (m as any)._id === targetId))) {
          return prev;
        }
        return [...prev, sentMsg];
      });
      setConversations((prev) =>
        prev.map((c) =>
          c.id === selectedConvId
            ? { ...c, lastMessageText: textToSend, lastMessageAt: new Date().toISOString() }
            : c
        )
      );
      setTimeout(scrollToBottom, 50);
      showToast('Message sent', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send message', 'error');
      setMessageText(textToSend); // restore on error
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
    }
  };

  // Create Deal from conversation
  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation?.contactId || !newDealTitle.trim()) return;

    try {
      const deal = await dealsApi.create({
        contactId: activeConversation.contactId,
        title: newDealTitle.trim(),
        stage: newDealStage,
        value: Number(newDealValue) || 0,
      });
      setDeals((prev) => [...prev, deal]);
      setIsDealModalOpen(false);
      setNewDealTitle('');
      showToast('Deal created successfully', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create deal', 'error');
    }
  };

  // Webchat visitors see "agent is typing". Cosmetic, so failures are ignored; sends at most every 3s
  // while typing and a "stopped" signal after 4s of silence.
  const typingSentAtRef = useRef(0);
  const typingStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
    };
  }, []);
  // Webchat visitors see blue ticks once an agent has their conversation open. Cosmetic, so failures are ignored.
  // The server's "read" event updates `messages`, which ends the loop; a message that is already read is skipped.
  useEffect(() => {
    if (!selectedConvId || !canWorkConversations || activeConversation?.channelType !== 'webchat') return;
    if (document.hidden) return;
    const hasUnreadFromVisitor = messages.some((m) => m.direction === 'inbound' && m.status !== 'read');
    if (hasUnreadFromVisitor) conversationsApi.markRead(selectedConvId).catch(() => {});
  }, [selectedConvId, messages, canWorkConversations, activeConversation?.channelType]);

  const notifyAgentTyping = (text: string) => {
    if (!selectedConvId || !canWorkConversations || activeConversation?.channelType !== 'webchat') return;
    const conversationId = selectedConvId;
    if (text.trim() && Date.now() - typingSentAtRef.current > 3000) {
      typingSentAtRef.current = Date.now();
      conversationsApi.sendTyping(conversationId, true).catch(() => {});
    }
    if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
    typingStopTimerRef.current = setTimeout(() => {
      typingSentAtRef.current = 0;
      conversationsApi.sendTyping(conversationId, false).catch(() => {});
    }, 4000);
  };

  // Who wrote an outbound message, so agents can tell bot replies from human ones.
  const senderLabelOf = (msg: Message): string | null => {
    if (msg.direction !== 'outbound') return null;
    if (msg.senderType === 'bot') return 'Bot';
    if (!msg.senderUserId) return null;
    const agent = assignees.find((a) => a.id === msg.senderUserId);
    return agent ? agent.name || agent.email : 'Agent';
  };

  const handleResumeBot = async () => {
    if (!selectedConvId) return;
    setIsResumingBot(true);
    try {
      await conversationsApi.resumeBot(selectedConvId);
      showToast('AI Bot / Flow reply mode resumed for this conversation', 'success');
      await handleConversationChanged();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to resume AI bot', 'error');
    } finally {
      setIsResumingBot(false);
    }
  };

  // Filter conversations
  const filteredConversations = conversations.filter((c) => {
    const matchesSearch =
      (c.contactName && c.contactName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (c.contactExternalId && c.contactExternalId.includes(searchQuery)) ||
      (c.lastMessageText && c.lastMessageText.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesChannel = channelFilter === 'all' || c.channelType === channelFilter;

    return matchesSearch && matchesChannel;
  });

  const renderRightPaneContent = () => {
    if (!activeConversation) return null;

    return (
      <div className="space-y-4">
        {/* Dual-Tab Navigation: Profile & CRM vs AI Copilot + Collapse Toggle */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1 p-1 bg-gray-100/80 rounded-xl border border-gray-200/60 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setRightPaneTab('crm')}
              className={cn(
                'flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all truncate',
                rightPaneTab === 'crm'
                  ? 'bg-white text-gray-900 shadow-2xs'
                  : 'text-gray-500 hover:text-gray-900'
              )}
            >
              <User className="w-3.5 h-3.5 text-primary-600 shrink-0" />
              <span className="truncate">CRM & Deals</span>
            </button>
            {canWorkConversations && (
              <button
                type="button"
                onClick={() => setRightPaneTab('copilot')}
                className={cn(
                  'flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all truncate',
                  rightPaneTab === 'copilot'
                    ? 'bg-white text-violet-700 shadow-2xs font-bold'
                    : 'text-gray-500 hover:text-violet-700'
                )}
              >
                <Sparkles className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                <span className="truncate">AI Copilot</span>
              </button>
            )}
          </div>

          {/* Inline Collapse Button on Desktop/Laptop */}
          <button
            type="button"
            onClick={() => {
              setIsRightPanelCollapsed(true);
              try { localStorage.setItem('omni_inbox_right_panel_collapsed', 'true'); } catch {}
            }}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors shrink-0 hidden lg:flex items-center justify-center"
            title="Collapse Deals & Copilot panel"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        </div>

        {rightPaneTab === 'crm' ? (
          <div className="space-y-6">
            {/* Contact Details */}
            <div>
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">
                Contact Details
              </h4>
              <div className="p-4 rounded-xl bg-slate-50 border border-gray-100 space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-xs font-semibold text-gray-900">
                    {contact?.name || activeConversation.contactName || 'No Name Set'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Radio className="w-3.5 h-3.5 text-gray-400" />
                  <span className="capitalize">{activeConversation.channelType}</span>
                  {(activeConversation.channelDisplayName || activeConversation.channelType === 'webchat') && (
                    <span className="truncate" title={conversationChannelLabel(activeConversation)}>
                      · {conversationChannelLabel(activeConversation)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                  <span>{contact?.externalId || activeConversation.contactExternalId}</span>
                </div>
                {contact?.attributes?.email && (
                  <div className="text-xs text-gray-600 truncate">
                    ✉️ {contact.attributes.email}
                  </div>
                )}
                {(() => {
                  const rawTags = contact?.attributes?.tags || (contact as any)?.tags || [];
                  const contactTags: string[] = Array.isArray(rawTags) ? rawTags : [];
                  if (contactTags.length === 0) return null;
                  return (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {contactTags.map((t: string) => (
                        <Badge key={t} variant="secondary" size="sm">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* CRM Deals associated with this contact */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Deals ({deals.length})
                </h4>
                <button
                  onClick={() => setIsDealModalOpen(true)}
                  className="text-xs text-primary-600 hover:text-primary-700 font-semibold"
                >
                  + Add
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {deals.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No deals attached to this contact.</p>
                ) : (
                  deals.map((deal) => (
                    <div key={deal.id} className="p-3 rounded-xl border border-gray-100 bg-gray-50/50 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-900">{deal.title}</span>
                        <Badge variant="warning" size="sm">
                          {deal.stage}
                        </Badge>
                      </div>
                      <p className="text-xs font-semibold text-primary-700">
                        {formatDealValue(deal.value)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Customer Orders */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Orders ({orders.length})
                </h4>
                <Link
                  to="/orders"
                  className="text-xs text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-1"
                >
                  <span>View All</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {orders.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No orders found for this contact.</p>
                ) : (
                  orders.slice(0, 5).map((ord) => (
                    <div key={ord.id} className="p-3 rounded-xl border border-gray-100 bg-gray-50/50 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-900">{ord.orderNumber}</span>
                        <Badge
                          variant={
                            ord.status === 'completed'
                              ? 'success'
                              : ord.status === 'cancelled' || ord.status === 'refunded'
                              ? 'danger'
                              : ord.status === 'paid' || ord.status === 'processing'
                              ? 'purple'
                              : 'warning'
                          }
                          size="sm"
                        >
                          {ord.status}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">{ord.items?.length || 0} items</span>
                        <span className="font-bold text-emerald-700">
                          {formatMoney(ord.totalAmount ?? ord.total_amount ?? 0, ord.currency)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-0.5 text-[10px] text-gray-400">
                        <span>
                          Payment:{' '}
                          <strong className={(ord.paymentStatus || ord.payment_status) === 'captured' ? 'text-emerald-600' : 'text-amber-600'}>
                            {ord.paymentStatus || ord.payment_status}
                          </strong>
                        </span>
                        <span>
                          {ord.createdAt || ord.created_at ? new Date(ord.createdAt || ord.created_at || '').toLocaleDateString() : ''}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : (
          /* AI Copilot Suite */
          <div className="space-y-4">
            {/* Copilot Sub-Navigation */}
            <div className="flex items-center gap-1 p-0.5 bg-violet-50/80 rounded-xl border border-violet-200/60">
              <button
                type="button"
                onClick={() => setCopilotTab('summary')}
                className={cn(
                  'flex-1 py-1 text-[11px] font-bold rounded-lg transition-all',
                  copilotTab === 'summary' ? 'bg-white text-violet-800 shadow-2xs' : 'text-violet-600 hover:text-violet-900'
                )}
              >
                Summary
              </button>
              <button
                type="button"
                onClick={() => {
                  setCopilotTab('rephrase');
                  if (!rephraseInput && messageText) {
                    setRephraseInput(messageText);
                  }
                }}
                className={cn(
                  'flex-1 py-1 text-[11px] font-bold rounded-lg transition-all',
                  copilotTab === 'rephrase' ? 'bg-white text-violet-800 shadow-2xs' : 'text-violet-600 hover:text-violet-900'
                )}
              >
                Rephrase
              </button>
              <button
                type="button"
                onClick={() => setCopilotTab('classify')}
                className={cn(
                  'flex-1 py-1 text-[11px] font-bold rounded-lg transition-all',
                  copilotTab === 'classify' ? 'bg-white text-violet-800 shadow-2xs' : 'text-violet-600 hover:text-violet-900'
                )}
              >
                Classifier
              </button>
            </div>

            {/* 1. Summary Sub-Tool */}
            {copilotTab === 'summary' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                    <ListChecks className="w-3.5 h-3.5 text-violet-600" />
                    Thread Summary
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGenerateSummary}
                    isLoading={isLoadingSummary}
                    icon={<Sparkles className="w-3 h-3 text-violet-600" />}
                  >
                    {conversationSummary ? 'Regenerate' : 'Generate'}
                  </Button>
                </div>

                {isLoadingSummary ? (
                  <div className="p-6 rounded-2xl bg-violet-50/50 border border-violet-100 text-center space-y-2">
                    <Spinner size="sm" />
                    <p className="text-xs text-violet-700 font-medium">Analyzing conversation context & sentiment...</p>
                  </div>
                ) : conversationSummary ? (
                  <div className="space-y-3 animate-in fade-in duration-200">
                    {/* Sentiment & Intent Badges */}
                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-violet-50/70 border border-violet-100">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] uppercase font-bold text-violet-900">Sentiment:</span>
                        <Badge
                          variant={
                            conversationSummary.sentiment === 'positive'
                              ? 'success'
                              : conversationSummary.sentiment === 'negative'
                              ? 'danger'
                              : conversationSummary.sentiment === 'mixed'
                              ? 'warning'
                              : 'secondary'
                          }
                          size="sm"
                        >
                          {conversationSummary.sentiment || 'neutral'}
                        </Badge>
                      </div>
                      {(conversationSummary.mainIntent || conversationSummary.intent) && (
                        <div className="flex items-center gap-1">
                          <Badge variant="purple" size="sm" className="font-mono">
                            {conversationSummary.mainIntent || conversationSummary.intent}
                          </Badge>
                        </div>
                      )}
                    </div>

                    {/* Summary Text */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-gray-200/70 text-xs text-gray-800 leading-relaxed">
                      <p className="font-medium">{conversationSummary.summary}</p>
                    </div>

                    {/* Key Bullets */}
                    {conversationSummary.keyPoints && conversationSummary.keyPoints.length > 0 && (
                      <div className="space-y-1.5">
                        <h5 className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                          Key Details
                        </h5>
                        <ul className="space-y-1">
                          {conversationSummary.keyPoints.map((point, idx) => (
                            <li key={idx} className="text-xs text-gray-600 flex items-start gap-1.5">
                              <span className="text-violet-500 font-bold">•</span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Action Items / Suggested Action */}
                    {((conversationSummary.actionItems && conversationSummary.actionItems.length > 0) || conversationSummary.suggestedAction) && (
                      <div className="space-y-1.5">
                        <h5 className="text-[11px] font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Next Action Items
                        </h5>
                        <div className="space-y-1">
                          {(conversationSummary.actionItems || (conversationSummary.suggestedAction ? [conversationSummary.suggestedAction] : [])).map((item, idx) => (
                            <div
                              key={idx}
                              className="p-2 rounded-lg bg-emerald-50/60 border border-emerald-100 flex items-center justify-between gap-2 text-xs text-emerald-950"
                            >
                              <span className="truncate">{item}</span>
                              <button
                                type="button"
                                onClick={() => setMessageText(item)}
                                className="text-[10px] font-bold text-emerald-700 hover:text-emerald-900 shrink-0 hover:underline"
                                title="Insert item into composer"
                              >
                                Use
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-gray-50 border border-dashed border-gray-200 text-center space-y-2">
                    <Brain className="w-8 h-8 mx-auto text-violet-400 opacity-60" />
                    <p className="text-xs text-gray-600 font-medium">No summary generated yet.</p>
                    <p className="text-[11px] text-gray-400">Click the button above to analyze this chat.</p>
                  </div>
                )}
              </div>
            )}

            {/* 2. Rephrase Sub-Tool */}
            {copilotTab === 'rephrase' && (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-gray-800">Draft Message</label>
                    {messageText && (
                      <button
                        type="button"
                        onClick={() => setRephraseInput(messageText)}
                        className="text-[10px] text-violet-600 hover:text-violet-900 font-semibold"
                      >
                        Copy from Composer
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={rephraseInput}
                    onChange={(e) => setRephraseInput(e.target.value)}
                    placeholder="Type or paste your draft reply here..."
                    className="w-full text-xs rounded-xl border border-gray-200 p-2.5 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                {/* Tone Selector */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Select Tone Persona
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'professional', label: '👔 Professional' },
                      { id: 'friendly', label: '😊 Friendly' },
                      { id: 'concise', label: '⚡ Concise' },
                      { id: 'bullet_points', label: '📋 Bullet Points' },
                      { id: 'sales_pitch', label: '🎯 Sales Pitch' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setRephraseTone(t.id as any)}
                        className={cn(
                          'py-1.5 px-2 rounded-xl text-[11px] font-semibold transition-all border text-left truncate',
                          rephraseTone === t.id
                            ? 'bg-violet-600 text-white border-violet-600 shadow-2xs'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-violet-50 hover:border-violet-200'
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  className="w-full bg-violet-600 hover:bg-violet-700"
                  onClick={handleRephraseMessage}
                  isLoading={isRephrasing}
                  icon={<Wand2 className="w-3.5 h-3.5" />}
                >
                  Rephrase with AI
                </Button>

                {/* Rephrased Result Card */}
                {rephraseResult && (
                  <div className="p-3 bg-violet-50/80 rounded-xl border border-violet-200 space-y-2 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-violet-900 uppercase tracking-wider">
                        Rephrased Output
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(rephraseResult);
                            showToast('Copied to clipboard', 'success');
                          }}
                          className="p-1 rounded text-violet-600 hover:text-violet-900 hover:bg-violet-100"
                          title="Copy text"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-gray-800 whitespace-pre-wrap leading-relaxed bg-white p-2.5 rounded-lg border border-violet-100">
                      {rephraseResult}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full bg-white hover:bg-violet-50 text-violet-700 border-violet-300 font-bold"
                      onClick={() => {
                        setMessageText(rephraseResult);
                        showToast('Inserted into composer', 'success');
                      }}
                      icon={<CornerDownLeft className="w-3.5 h-3.5" />}
                    >
                      Insert into Composer
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* 3. Intent & Urgency Classifier Sub-Tool */}
            {copilotTab === 'classify' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-gray-800 mb-1">
                    Customer Message to Classify
                  </label>
                  <textarea
                    rows={3}
                    value={classifyText}
                    onChange={(e) => setClassifyText(e.target.value)}
                    placeholder="Paste incoming message to detect intent and urgency..."
                    className="w-full text-xs rounded-xl border border-gray-200 p-2.5 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  className="w-full bg-fuchsia-600 hover:bg-fuchsia-700"
                  onClick={() => handleClassifyIntent()}
                  isLoading={isClassifying}
                  icon={<Zap className="w-3.5 h-3.5" />}
                >
                  Classify Intent & Urgency
                </Button>

                {intentClassification && (
                  <div className="p-3 bg-fuchsia-50/70 rounded-xl border border-fuchsia-200 space-y-2.5 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-fuchsia-900 uppercase tracking-wider">
                        Classification Result
                      </span>
                      <Badge
                        variant={
                          intentClassification.urgency === 'critical'
                            ? 'danger'
                            : intentClassification.urgency === 'high'
                            ? 'warning'
                            : 'secondary'
                        }
                        size="sm"
                      >
                        Urgency: {intentClassification.urgency || 'medium'}
                      </Badge>
                    </div>

                    <div className="space-y-1 bg-white p-2.5 rounded-lg border border-fuchsia-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">Detected Intent:</span>
                        <span className="font-mono font-bold text-fuchsia-900">
                          {intentClassification.intent}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">Sentiment:</span>
                        <Badge variant="secondary" size="sm">
                          {intentClassification.sentiment || 'neutral'}
                        </Badge>
                      </div>
                      {intentClassification.confidence ? (
                        <div className="pt-1">
                          <div className="flex items-center justify-between text-[10px] text-gray-500 mb-0.5">
                            <span>Confidence:</span>
                            <span className="font-mono font-bold">
                              {Math.round(intentClassification.confidence * 100)}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-fuchsia-600 rounded-full"
                              style={{ width: `${Math.round(intentClassification.confidence * 100)}%` }}
                            />
                          </div>
                        </div>
                      ) : null}
                    </div>

                    {intentClassification.entities && Object.keys(intentClassification.entities).length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">
                          Extracted Entities:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(intentClassification.entities).map(([k, v]) => (
                            <span key={k} className="text-[10px] bg-white px-1.5 py-0.5 rounded border border-fuchsia-200 font-mono text-fuchsia-950">
                              {k}: {String(v)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-[calc(100dvh-5.2rem)] md:h-[calc(100vh-8rem)] bg-white rounded-none sm:rounded-2xl border border-gray-200/80 shadow-sm flex overflow-hidden relative">
      {/* ==================== LEFT PANE: Conversations List ==================== */}
      <div className={cn('border-r border-gray-200 flex flex-col shrink-0 bg-slate-50/50 transition-all duration-200', selectedConvId ? 'hidden md:flex md:w-80 lg:w-80 xl:w-96' : 'w-full md:w-80 lg:w-80 xl:w-96 flex')}>
        {/* Header & Filters */}
        <div className="p-4 border-b border-gray-200 space-y-3 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary-600" />
                Inbox ({conversations.length})
              </h2>
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium transition-colors',
                  isConnected
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                    : wsStatus === 'connecting' || wsStatus === 'reconnecting'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200/60'
                    : 'bg-gray-100 text-gray-500 border border-gray-200'
                )}
                title={`WebSocket: ${wsStatus}`}
              >
                <span
                  className={cn(
                    'w-1.5 h-1.5 rounded-full',
                    isConnected
                      ? 'bg-emerald-500 animate-pulse'
                      : wsStatus === 'connecting' || wsStatus === 'reconnecting'
                      ? 'bg-amber-500 animate-ping'
                      : 'bg-gray-400'
                  )}
                />
                {isConnected ? 'Live' : wsStatus === 'reconnecting' ? 'Reconnecting' : 'Offline'}
              </span>
            </div>
            <button
              onClick={loadConversations}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search chat or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-gray-100 border border-transparent focus:bg-white focus:border-primary-500 focus:outline-none"
            />
          </div>

          {/* Status & Channel Filters */}
          <div className="flex items-center gap-1.5 pt-1">
            {(['all', 'open', 'pending', 'closed'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={cn(
                  'px-2.5 py-1 text-[11px] font-semibold rounded-lg capitalize transition-colors',
                  filterStatus === status
                    ? 'bg-primary-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {status}
              </button>
            ))}

            <select
              value={channelFilter}
              aria-label="Filter by channel"
              onChange={(e) => setChannelFilter(e.target.value)}
              className="ml-auto text-[11px] bg-gray-100 font-semibold text-gray-700 px-2 py-1 rounded-lg border-0 focus:ring-1 focus:ring-primary-500 cursor-pointer"
            >
              <option value="all">All Channels</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="telegram">Telegram</option>
              <option value="webchat">Live Webchat</option>
            </select>
          </div>

          {/* Ownership filters: who holds the case, and which team it is routed to */}
          <div className="flex items-center gap-1.5">
            {(['everyone', 'mine', 'unassigned'] as const).map((scope) => (
              <button
                key={scope}
                onClick={() => setScopeFilter(scope)}
                className={cn(
                  'px-2.5 py-1 text-[11px] font-semibold rounded-lg capitalize transition-colors',
                  scopeFilter === scope
                    ? 'bg-slate-700 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {scope}
              </button>
            ))}

            {teams.length > 0 && (
              <select
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value)}
                aria-label="Filter by team"
                className="ml-auto text-[11px] bg-gray-100 font-semibold text-gray-700 px-2 py-1 rounded-lg border-0 focus:ring-1 focus:ring-primary-500 cursor-pointer"
              >
                <option value="all">All Teams</option>
                {belongsToATeam && <option value="mine">My Teams</option>}
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Conversation Items */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100 scrollbar-hide">
          {isLoadingList ? (
            <div className="py-12">
              <Spinner size="md" />
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-xs space-y-2">
              <MessageSquare className="w-8 h-8 mx-auto opacity-40" />
              <p>No conversations found</p>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isSelected = conv.id === selectedConvId;
              return (
                <div
                  key={conv.id}
                  onClick={() => setSearchParams({ id: conv.id })}
                  className={cn(
                    'p-3.5 cursor-pointer transition-all duration-150 flex items-start gap-3 hover:bg-white',
                    isSelected ? 'bg-white border-l-4 border-l-primary-600 shadow-xs' : 'bg-transparent'
                  )}
                >
                  {/* Channel/Avatar Icon */}
                  <div className="relative shrink-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-200 to-slate-100 flex items-center justify-center font-bold text-xs text-slate-700 uppercase">
                      {conv.contactName ? conv.contactName.substring(0, 2) : 'CT'}
                    </div>
                    <span
                      className={cn(
                        'absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[9px] text-white font-bold ring-2 ring-white',
                        conv.channelType === 'whatsapp'
                          ? 'bg-emerald-500'
                          : conv.channelType === 'telegram'
                          ? 'bg-blue-500'
                          : 'bg-indigo-600'
                      )}
                    >
                      {conv.channelType === 'whatsapp' ? 'W' : conv.channelType === 'telegram' ? 'T' : '💬'}
                    </span>
                  </div>

                  {/* Conversation details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p
                        className={cn(
                          'text-xs font-semibold truncate',
                          isSelected ? 'text-primary-900' : 'text-gray-900'
                        )}
                      >
                        {conv.contactName || conv.contactExternalId || 'Unknown'}
                      </p>
                      <span className="text-[10px] text-gray-400 shrink-0">
                        {formatRelativeTime(conv.lastMessageAt || conv.createdAt)}
                      </span>
                    </div>

                    <p className="text-[11px] text-gray-500 truncate mt-0.5">
                      {conv.lastMessageText ? <WhatsAppText text={conv.lastMessageText} /> : 'No message preview'}
                    </p>

                    <div className="flex items-center gap-1.5 mt-2">
                      <Badge
                        variant={
                          conv.status === 'open' ? 'success' : conv.status === 'pending' ? 'warning' : 'secondary'
                        }
                        size="sm"
                        className="text-[10px] px-1.5 py-0"
                      >
                        {conv.status === 'pending' ? 'needs agent' : conv.status}
                      </Badge>
                      {conv.status !== 'closed' && (conv.handoffPriority === 'urgent' || conv.handoffPriority === 'high') && (
                        <span
                          className={cn(
                            'px-1.5 py-0 rounded text-[10px] font-bold uppercase',
                            conv.handoffPriority === 'urgent' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'
                          )}
                        >
                          {conv.handoffPriority}
                        </span>
                      )}
                      {(conv.channelDisplayName || conv.channelType === 'webchat') && (
                        <span
                          title={conversationChannelLabel(conv)}
                          className={cn(
                            'text-[10px] truncate',
                            conv.channelType === 'webchat'
                              ? 'px-1.5 py-0 rounded border bg-indigo-50 text-indigo-700 border-indigo-200 font-medium'
                              : 'text-gray-400'
                          )}
                        >
                          {conversationChannelLabel(conv)}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 truncate mt-1">
                      {conv.assignedAgentName ? `Agent: ${conv.assignedAgentName}` : 'Unassigned'}
                      {conv.assignedTeamName && ` · Team: ${conv.assignedTeamName}`}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ==================== MIDDLE PANE: Active Chat Messages ==================== */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={cn(
          'flex-1 flex flex-col min-w-0 bg-slate-50/30 transition-all duration-200',
          selectedConvId ? 'flex w-full' : 'hidden md:flex'
        )}
      >
        {activeConversation ? (
          <>
            {/* Chat Header */}
            <div className="px-3.5 sm:px-6 py-2.5 sm:py-4 bg-white border-b border-gray-200 flex items-center justify-between sticky top-0 z-10 shrink-0">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                {/* WhatsApp Mobile Back Button */}
                <button
                  type="button"
                  onClick={handleBackToList}
                  className="md:hidden -ml-1.5 p-1.5 rounded-full text-gray-700 hover:text-gray-900 hover:bg-gray-100 active:bg-gray-200 transition-colors flex items-center justify-center shrink-0"
                  title="Back to conversation list"
                  aria-label="Back to conversations"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-800" />
                </button>
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                  {activeConversation.contactName ? activeConversation.contactName.substring(0, 2) : 'CT'}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <h3 className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                      {activeConversation.contactName || activeConversation.contactExternalId}
                    </h3>
                    <Badge
                      variant={
                        activeConversation.channelType === 'whatsapp'
                          ? 'success'
                          : activeConversation.channelType === 'telegram'
                          ? 'primary'
                          : 'secondary'
                      }
                      size="sm"
                      className={cn(
                        "text-[10px] px-1.5 py-0 shrink-0",
                        activeConversation.channelType === 'webchat' && "bg-indigo-50 text-indigo-700 border-indigo-200"
                      )}
                    >
                      {activeConversation.channelType === 'webchat' ? (
                        <span
                          className="block max-w-[180px] sm:max-w-[280px] truncate"
                          title={conversationChannelLabel(activeConversation)}
                        >
                          {conversationChannelLabel(activeConversation)}
                        </span>
                      ) : (
                        activeConversation.channelType
                      )}
                    </Badge>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-gray-500 flex items-center gap-1.5 mt-0.5 truncate">
                    <Phone className="w-3 h-3 text-gray-400 shrink-0" />
                    <span className="truncate">{activeConversation.contactExternalId || 'No external phone'}</span>
                    {activeConversation.channelType === 'whatsapp' && sessionSecondsLeft !== null && sessionSecondsLeft > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/80 ml-1 shrink-0" title="WhatsApp 24-hour service window remaining">
                        <Clock className="w-2.5 h-2.5 text-emerald-600" />
                        <span>{formatCountdown(sessionSecondsLeft)}</span>
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Resume AI Bot: only while a person owns the case, and only for people who can act on it */}
                {activeConversation.botPaused && activeConversation.status !== 'closed' && (
                  <span className="hidden sm:inline text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg">
                    Bot paused
                  </span>
                )}
                {canWorkConversations && activeConversation.botPaused && activeConversation.status !== 'closed' && (
                  <button
                    type="button"
                    onClick={handleResumeBot}
                    disabled={isResumingBot}
                    className="p-2 sm:p-2.5 rounded-xl bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50 flex items-center justify-center shadow-2xs transition-all disabled:opacity-50"
                    title="Resume AI Bot (Transfer back to autonomous AI reply mode)"
                    aria-label="Resume AI Bot"
                  >
                    {isResumingBot ? (
                      <RefreshCw className="w-4 h-4 text-emerald-600 animate-spin" />
                    ) : (
                      <Bot className="w-4 h-4 text-emerald-600" />
                    )}
                  </button>
                )}

                {/* User Profile & CRM / Copilot Panel Toggle Icon Button */}
                <button
                  type="button"
                  onClick={() => toggleRightPanel()}
                  className={cn(
                    'p-2 sm:p-2.5 rounded-xl flex items-center justify-center transition-all shadow-2xs border select-none',
                    (!isRightPanelCollapsed || isMobileDrawerOpen)
                      ? 'bg-primary-600 text-white border-primary-600 shadow-primary-500/20'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                  )}
                  title="Toggle Contact Details, CRM Deals & AI Copilot"
                >
                  <User className="w-4 h-4" />
                </button>
              </div>
            </div>

            <ConversationActions
              conversation={activeConversation}
              assignees={assignees}
              teams={teams}
              onChanged={handleConversationChanged}
            />

            <HandoffBanner conversation={activeConversation} />

            {/* Messages Feed */}
            <div
              ref={messagesContainerRef}
              onScroll={handleMessagesScroll}
              onLoadCapture={handleMessagesMediaLoad}
              onLoadedMetadataCapture={handleMessagesMediaLoad}
              className="flex-1 p-6 overflow-y-auto space-y-4 scrollbar-hide"
            >
              {isLoadingMessages ? (
                <div className="py-12">
                  <Spinner size="md" />
                </div>
              ) : messages.length === 0 ? (
                <div className="py-20 text-center text-gray-400 text-xs">
                  <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  No messages in this conversation yet. Send the first message below.
                </div>
              ) : (
                <>
                {hasOlder && (
                  <div className="text-center text-xs text-gray-500" role="status">
                    {olderFailed && <span className="mr-2">Could not load earlier messages.</span>}
                    <button
                      type="button"
                      onClick={() => void loadOlder()}
                      disabled={isLoadingOlder}
                      className="px-3 py-1.5 rounded-full bg-white border border-gray-200 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                    >
                      {isLoadingOlder ? 'Loading…' : olderFailed ? 'Try again' : 'Load earlier messages'}
                    </button>
                  </div>
                )}
                {messages.map((msg, index) => {
                  const isOutbound = msg.direction === 'outbound';
                  const mediaUrl = getMediaUrl(msg);
                  const msgType = msg.type || msg.content?.type || 'text';
                  const isImage = msgType === 'image' || msgType === 'sticker';
                  const isDocument = msgType === 'document' || msgType === 'file';
                  const isAudio = msgType === 'audio';
                  const isVideo = msgType === 'video';
                  const mediaFailed = !!mediaUrl && !!failedMediaUrls[mediaUrl];
                  const isTemplate =
                    msgType === 'template' ||
                    !!msg.content?.templateName ||
                    !!msg.content?.template_name ||
                    (typeof msg.text === 'string' && msg.text.startsWith('[Template:'));
                  const isOrder = msgType === 'order' || !!(msg.raw as any)?.order || !!msg.content?.order;
                  const rawOrderData = (msg.raw as any)?.order || msg.content?.order;
                  const orderProductItems: Array<{ product_retailer_id?: string; sku?: string; name?: string; quantity?: number; item_price?: number; unitPrice?: number; currency?: string }> =
                    rawOrderData?.product_items || msg.content?.product_items || msg.content?.items || [];
                  const orderCustomerNote = rawOrderData?.text || msg.content?.customerNote || msg.content?.text;
                  const orderCurrency = orderProductItems[0]?.currency || 'INR';
                  const orderTotal = orderProductItems.reduce(
                    (acc, item) => acc + (Number(item.item_price || item.unitPrice || 0) * Number(item.quantity || 1)),
                    0
                  );

                  return (
                    <div
                      key={msg._id || msg.id || index}
                      className={cn('flex flex-col', isOutbound ? 'items-end' : 'items-start')}
                    >
                      {isTemplate ? (
                        <div className={cn('flex flex-col max-w-[420px]', isOutbound ? 'items-end' : 'items-start')}>
                          <WhatsAppTemplateCard
                            message={msg}
                            channelId={activeChannelId}
                            isOutbound={isOutbound}
                            onQuickReplyClick={(replyText) => {
                              setMessageText(replyText);
                            }}
                          />
                          {/* Message Timestamp & Status Ticks */}
                          <div
                            className={cn(
                              'flex items-center gap-1 text-[10px] pt-1 px-1',
                              isOutbound ? 'text-gray-400 justify-end' : 'text-gray-400 justify-start'
                            )}
                          >
                            {senderLabelOf(msg) && <span className="font-semibold">{senderLabelOf(msg)}</span>}
                            <span>{formatDateTime(msg.createdAt || msg.sentAt)}</span>
                            {isOutbound && <MessageStatusTicks status={msg.status} palette="onLight" />}
                          </div>
                        </div>
                      ) : (
                        <div
                          className={cn(
                            'max-w-md px-3.5 py-2.5 rounded-2xl shadow-xs text-xs space-y-1.5',
                            isOutbound
                              ? 'bg-primary-600 text-white rounded-tr-none'
                              : 'bg-white text-gray-900 border border-gray-200/80 rounded-tl-none'
                          )}
                        >
                          {senderLabelOf(msg) && (
                            <p className="text-[10px] font-semibold opacity-80">{senderLabelOf(msg)}</p>
                          )}

                          {/* Shown instead of a silent blank when an image/video/audio file fails to load */}
                          {mediaUrl && mediaFailed && (isImage || isVideo || isAudio) && (
                            <div
                              className={cn(
                                'flex items-center gap-2 p-2.5 rounded-xl border text-xs mb-1.5',
                                isOutbound
                                  ? 'bg-primary-700/40 border-primary-400/30 text-white'
                                  : 'bg-gray-50 border-gray-200 text-gray-700'
                              )}
                            >
                              <span className="flex-1">This file could not be loaded.</span>
                              <a
                                href={mediaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold underline"
                              >
                                Open <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          )}

                          {/* 1. Image / Sticker Attachment */}
                          {isImage && mediaUrl && !mediaFailed && (
                            <div className="relative group overflow-hidden rounded-xl border border-black/5 mb-1.5">
                              <img
                                src={mediaUrl}
                                alt={msg.text || 'Received image'}
                                className="max-h-64 w-full object-cover rounded-xl cursor-pointer hover:opacity-95 transition-opacity"
                                onClick={() => setPreviewImage(mediaUrl)}
                                onError={() => markMediaFailed(mediaUrl)}
                                loading="lazy"
                              />
                              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => setPreviewImage(mediaUrl)}
                                  className="p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-lg backdrop-blur-xs"
                                  title="View full image"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* 2. Document / PDF Attachment */}
                          {isDocument && (
                            <div
                              className={cn(
                                'flex items-center gap-3 p-3 rounded-xl border mb-1.5',
                                isOutbound
                                  ? 'bg-primary-700/40 border-primary-400/30 text-white'
                                  : 'bg-gray-50 border-gray-200 text-gray-800'
                              )}
                            >
                              <div className={cn(
                                'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                                isOutbound ? 'bg-primary-500/50' : 'bg-red-50 text-red-600'
                              )}>
                                <FileText className="w-5 h-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-xs truncate">
                                  {msg.content?.filename || (msg.text?.startsWith('[Document') ? msg.text.replace(/^\[Document:?\s*|\]$/g, '') : msg.text) || 'Document'}
                                </p>
                                <p className={cn('text-[10px]', isOutbound ? 'text-primary-200' : 'text-gray-400')}>
                                  {msg.content?.filesize ? `${Math.round(msg.content.filesize / 1024)} KB` : 'Attachment'}
                                </p>
                              </div>
                              {mediaUrl && (
                                <a
                                  href={mediaUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download
                                  className={cn(
                                    'p-2 rounded-lg transition-colors shrink-0',
                                    isOutbound
                                      ? 'bg-white/20 hover:bg-white/30 text-white'
                                      : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'
                                  )}
                                  title="Download document"
                                >
                                  <Download className="w-4 h-4" />
                                </a>
                              )}
                            </div>
                          )}

                          {/* 3. Audio / Voice Note */}
                          {isAudio && (
                            <div className="pt-1 pb-0.5 min-w-[240px]">
                              {mediaUrl && mediaFailed ? null : mediaUrl ? (
                                <audio
                                  controls
                                  src={mediaUrl}
                                  className="w-full h-8"
                                  preload="metadata"
                                  onError={() => markMediaFailed(mediaUrl)}
                                />
                              ) : (
                                <div className="flex items-center gap-2 p-2 rounded-lg bg-black/10 text-xs">
                                  <Music className="w-4 h-4" />
                                  <span>Voice / Audio message</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* 4. Video Player */}
                          {isVideo && mediaUrl && !mediaFailed && (
                            <div className="rounded-xl overflow-hidden mb-1.5 border border-black/5">
                              <video
                                controls
                                src={mediaUrl}
                                className="max-h-64 w-full rounded-xl"
                                preload="metadata"
                                onError={() => markMediaFailed(mediaUrl)}
                              />
                            </div>
                          )}

                          {/* 5. WhatsApp Inbound Cart / Order */}
                          {isOrder && (
                            <div
                              className={cn(
                                'p-3 rounded-xl border mb-1.5 space-y-2 min-w-[240px]',
                                isOutbound
                                  ? 'bg-primary-700/40 border-primary-400/30 text-white'
                                  : 'bg-emerald-50/80 border-emerald-200 text-gray-900'
                              )}
                            >
                              <div className="flex items-center justify-between gap-2 border-b border-emerald-200/60 pb-1.5">
                                <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-800">
                                  <ShoppingBag className="w-4 h-4 text-emerald-600" />
                                  <span>WhatsApp Cart Order</span>
                                </div>
                                <Badge variant="success" size="sm">
                                  Cart
                                </Badge>
                              </div>

                              {/* Product Items */}
                              <div className="space-y-1 pt-0.5">
                                {orderProductItems.length > 0 ? (
                                  orderProductItems.map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between text-xs">
                                      <div className="truncate max-w-[180px]">
                                        <span className="font-semibold text-gray-800">
                                          {item.name || item.product_retailer_id || item.sku || `Item #${idx + 1}`}
                                        </span>
                                        <span className="text-[11px] text-gray-500 ml-1.5 font-medium">
                                          x{item.quantity || 1}
                                        </span>
                                      </div>
                                      <span className="font-semibold text-gray-900 shrink-0 ml-2">
                                        {formatMoney(
                                          Number(item.item_price || item.unitPrice || 0) * Number(item.quantity || 1),
                                          item.currency || 'INR'
                                        )}
                                      </span>
                                    </div>
                                  ))
                                ) : (
                                  <p className="text-xs italic text-gray-500">Cart items received from customer</p>
                                )}
                              </div>

                              {/* Total Amount & Notes */}
                              {orderProductItems.length > 0 && (
                                <div className="border-t border-emerald-200/60 pt-1.5 flex items-center justify-between text-xs font-bold">
                                  <span>Estimated Total:</span>
                                  <span className="text-emerald-700 font-extrabold text-sm">
                                    {formatMoney(orderTotal, orderCurrency)}
                                  </span>
                                </div>
                              )}

                              {orderCustomerNote && (
                                <p className="text-[11px] text-gray-600 italic bg-white/70 p-1.5 rounded-lg border border-emerald-100">
                                  Note: "{orderCustomerNote}"
                                </p>
                              )}

                              <div className="pt-0.5">
                                <Link
                                  to="/orders"
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                                >
                                  <span>Manage in Orders</span>
                                  <ExternalLink className="w-3 h-3" />
                                </Link>
                              </div>
                            </div>
                          )}

                          {/* Reply to a carousel card button: say which card it was on */}
                          {msg.content?.carouselCard?.index && (
                            <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide opacity-70">
                              Reply to carousel card {msg.content.carouselCard.index}
                            </p>
                          )}

                          {/* Message Text (Hide placeholder [Image]/[Audio] if media is rendered directly) */}
                          {(!mediaUrl || (!isImage && !isVideo && !isAudio && !isDocument) || (msg.text && !['[Image]', '[Audio]', '[Video]', '[Sticker]', '[Document]'].includes(msg.text.trim()) && !msg.text.startsWith('[Template:'))) && !isOrder && (
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                          )}

                          {/* Message Timestamp & Status Ticks */}
                          <div
                            className={cn(
                              'flex items-center justify-end gap-1 text-[10px] pt-1',
                              isOutbound ? 'text-primary-100' : 'text-gray-400'
                            )}
                          >
                            <span>{formatDateTime(msg.createdAt || msg.sentAt)}</span>
                            {isOutbound && <MessageStatusTicks status={msg.status} palette="onBubble" />}
                          </div>
                        </div>
                      )}

                      {/* Why it was not delivered: visible without hovering, details on click */}
                      {isOutbound && msg.status === 'failed' && (
                        <DeliveryFailureNote
                          variant="bubble"
                          code={msg.errorCode || msg.error_code}
                          message={msg.errorMessage || msg.error_message}
                          className="mt-1"
                        />
                      )}
                    </div>
                  );
                })}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Smart Reply Suggestions Bar */}
            {activeConversation && canWorkConversations && showSuggestions && (
              <div className="px-4 py-2 bg-gradient-to-r from-violet-50/80 via-purple-50/50 to-indigo-50/80 border-t border-violet-100 flex items-center gap-2 overflow-x-auto scrollbar-hide">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-violet-800 shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-violet-600 animate-pulse" />
                  <span>Smart Reply:</span>
                </div>

                {isLoadingSuggestions ? (
                  <div className="flex items-center gap-2 text-xs text-violet-600 py-0.5">
                    <Spinner size="sm" />
                    <span className="text-[11px] font-medium">Generating AI suggestions...</span>
                  </div>
                ) : replySuggestions.length > 0 ? (
                  <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
                    {replySuggestions.map((suggestion, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setMessageText(suggestion.text)}
                        className="group flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-violet-600 hover:text-white border border-violet-200/90 text-xs font-medium text-gray-800 transition-all shadow-2xs hover:shadow-xs shrink-0 max-w-[280px]"
                        title={suggestion.text}
                      >
                        <span className="truncate">{suggestion.text}</span>
                        {suggestion.confidence ? (
                          <span className="text-[9px] font-bold px-1 rounded bg-violet-100 group-hover:bg-violet-700 group-hover:text-white text-violet-800 shrink-0">
                            {Math.round(suggestion.confidence * 100)}%
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fetchSmartReplies()}
                    className="text-[11px] text-violet-700 hover:text-violet-950 font-semibold flex items-center gap-1 hover:underline"
                  >
                    <span>Get suggestions</span>
                    <Wand2 className="w-3 h-3" />
                  </button>
                )}

                <div className="ml-auto flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => fetchSmartReplies()}
                    disabled={isLoadingSuggestions}
                    className="p-1 rounded-lg text-violet-600 hover:text-violet-900 hover:bg-violet-100/60 transition-colors"
                    title="Refresh Suggestions"
                  >
                    <RefreshCw className={cn("w-3 h-3", isLoadingSuggestions && "animate-spin")} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSuggestions(false)}
                    className="p-1 rounded-lg text-gray-400 hover:text-gray-600 transition-colors"
                    title="Hide Suggestions"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}

            {/* Message Composer Input */}
            <div className="p-4 bg-white border-t border-gray-200">
              {/* Hidden File Input for Media Uploads */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                className="hidden"
                accept={MEDIA_ACCEPT}
              />

              {!canWorkConversations ? (
                <p className="text-xs text-gray-500 text-center">You have read-only access and cannot reply.</p>
              ) : activeConversation.status === 'closed' ? (
                <div className="flex items-center gap-2.5 p-3.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-700">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    <span className="font-semibold">This case is closed.</span> Use <strong>Reopen</strong> above to
                    reply. If the customer writes again, this same case reopens automatically.
                  </span>
                </div>
              ) : activeConversation.channelType === 'whatsapp' && sessionSecondsLeft === 0 ? (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-rose-50/90 border border-rose-200 rounded-xl">
                  <div className="flex items-center gap-2.5 text-rose-800 text-xs">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    <div>
                      <span className="font-semibold block">24-Hour Customer Care Window Expired</span>
                      <span className="text-[11px] text-rose-700">
                        Meta blocks freeform text & media after 24 hours of inactivity. Re-engage this customer by sending an approved WhatsApp Business template.
                      </span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    className="bg-rose-600 hover:bg-rose-700 text-white shrink-0 font-semibold"
                    onClick={openTemplateModal}
                    icon={<FileCheck className="w-4 h-4" />}
                  >
                    Send Template Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isSending}
                    title="Attach Media (Image, PDF, Document, Video, Audio)"
                    className="p-2.5 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded-xl transition-colors shrink-0 disabled:opacity-50"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  {activeConversation.channelType === 'whatsapp' && (
                    <button
                      type="button"
                      onClick={openTemplateModal}
                      disabled={isSending}
                      title="Send WhatsApp Business Template"
                      className="p-2.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors shrink-0 disabled:opacity-50"
                    >
                      <FileCheck className="w-4 h-4" />
                    </button>
                  )}

                  <input
                    type="text"
                    placeholder={isSending ? "Sending message..." : "Type a reply..."}
                    value={messageText}
                    disabled={isSending}
                    onChange={(e) => {
                      setMessageText(e.target.value);
                      notifyAgentTyping(e.target.value);
                    }}
                    className="flex-1 px-4 py-2.5 text-xs rounded-xl bg-gray-100 border border-transparent focus:bg-white focus:border-primary-500 focus:outline-none disabled:opacity-60"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={!messageText.trim() || isSending}
                    isLoading={isSending}
                    icon={<Send className="w-4 h-4" />}
                  >
                    Send
                  </Button>
                </form>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center p-8 text-gray-400">
            <div>
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30 text-gray-500" />
              <h3 className="text-sm font-semibold text-gray-700">Select a conversation</h3>
              <p className="text-xs text-gray-500 mt-1">Choose a chat from the left pane to view messages.</p>
            </div>
          </div>
        )}
      </div>

      {/* ==================== RIGHT PANE: Contact Details, CRM Deals & AI Copilot ==================== */}
      {activeConversation && !isRightPanelCollapsed && (
        <div className="w-80 lg:w-80 xl:w-88 border-l border-gray-200 bg-white p-4 overflow-y-auto hidden lg:flex flex-col space-y-4 shrink-0 transition-all duration-200">
          {renderRightPaneContent()}
        </div>
      )}

      {/* ==================== MOBILE SLIDE-OVER DRAWER (CRM & AI Copilot) ==================== */}
      {activeConversation && isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
              <div className="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2">
                  {rightPaneTab === 'copilot' ? (
                    <>
                      <Sparkles className="w-4 h-4 text-violet-400" />
                      <span className="text-sm font-bold">AI Copilot Suite</span>
                    </>
                  ) : (
                    <>
                      <User className="w-4 h-4 text-primary-400" />
                      <span className="text-sm font-bold">Contact & CRM Details</span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {renderRightPaneContent()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Send Media Modal */}
      <Modal
        isOpen={isMediaModalOpen}
        onClose={() => {
          setIsMediaModalOpen(false);
          setSelectedMediaFile(null);
          setMediaPreviewUrl(null);
          setMediaCaption('');
        }}
        title="Send Media Attachment"
        description={`Attach and send a file to ${activeConversation?.contactName || 'contact'}`}
      >
        <div className="space-y-4">
          {selectedMediaFile && (
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-3">
              {mediaPreviewUrl ? (
                <div className="relative rounded-lg overflow-hidden bg-black/5 max-h-60 flex items-center justify-center">
                  <img src={mediaPreviewUrl} alt="Upload preview" className="max-h-60 max-w-full object-contain rounded-lg" />
                </div>
              ) : (
                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
                  <FileText className="w-8 h-8 text-primary-600 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-gray-900 truncate">{selectedMediaFile.name}</p>
                    <p className="text-[11px] text-gray-500">
                      {(selectedMediaFile.size / (1024 * 1024)).toFixed(2)} MB • {selectedMediaFile.type || 'Document'}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Caption (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Add an optional caption to your media..."
                  value={mediaCaption}
                  onChange={(e) => setMediaCaption(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 bg-white focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              type="button"
              disabled={isUploadingMedia}
              onClick={() => {
                setIsMediaModalOpen(false);
                setSelectedMediaFile(null);
                setMediaPreviewUrl(null);
                setMediaCaption('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="button"
              disabled={!selectedMediaFile || isUploadingMedia}
              isLoading={isUploadingMedia}
              onClick={handleSendMedia}
              icon={<Send className="w-4 h-4" />}
            >
              Send Attachment
            </Button>
          </div>
        </div>
      </Modal>

      {/* WhatsApp Quick Template Modal */}
      <Modal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        title="Send WhatsApp Template Message"
        description="Re-engage customers or send structured notifications using pre-approved Meta HSM templates."
      >
        <div className="space-y-4">
          {isLoadingTemplates ? (
            <div className="p-8 text-center space-y-2">
              <Spinner size="md" />
              <p className="text-xs text-gray-500">Loading approved WhatsApp templates...</p>
            </div>
          ) : channelTemplates.length === 0 ? (
            <div className="p-6 bg-amber-50 rounded-xl border border-amber-200 text-center space-y-2">
              <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
              <h4 className="text-xs font-bold text-amber-900">No Approved Templates Found</h4>
              <p className="text-xs text-amber-700">
                This WhatsApp channel doesn't have any approved templates yet. Sync templates in Channel Settings or create new templates in Meta Business Suite.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Template Selector Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Choose Template
                </label>
                <select
                  value={selectedTemplate ? templateKey(selectedTemplate) : ''}
                  onChange={(e) => {
                    const tpl = channelTemplates.find((t) => templateKey(t) === e.target.value);
                    if (tpl) void handleSelectTemplate(tpl);
                  }}
                  className="w-full text-xs rounded-xl border border-gray-200 px-3.5 py-2.5 bg-white font-medium focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:outline-none"
                >
                  {channelTemplates.map((t) => (
                    <option key={templateKey(t)} value={templateKey(t)}>
                      {t.name} ({t.language}) {t.category ? `• ${t.category}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dynamic Parameter Inputs */}
              {templateDraft && selectedTemplate && (
                <div className="space-y-3">
                  {isLoadingValues ? (
                    <div className="p-4 flex items-center gap-2 text-xs text-gray-500">
                      <Spinner size="sm" />
                      <span>Filling in the values for this contact...</span>
                    </div>
                  ) : (
                    <TemplateValues
                      key={templateKey(selectedTemplate)}
                      id="inbox-template"
                      draft={templateDraft}
                      onChange={setTemplateDraft}
                      attributeKeys={[]}
                      note="Filled in for this contact. A change here is only for this message."
                      onUseTemplateValues={() => void handleSelectTemplate(selectedTemplate)}
                      disabled={isSendingTemplate}
                    >
                      {/* Header parameter or media uploader */}
                      {selectedHeaderType && (
                        <TemplateMediaUploader
                          headerType={selectedHeaderType}
                          value={templateDraft.media}
                          onChange={(media) => setTemplateDraft({ ...templateDraft, media })}
                          allowVariables={false}
                          label={
                            selectedHeaderType === 'TEXT'
                              ? 'Header Text / Variable {{1}}'
                              : `Template Header ${selectedHeaderType.toLowerCase()}`
                          }
                          description={
                            selectedHeaderType === 'TEXT'
                              ? 'Enter the text value for the header.'
                              : 'Upload an image, video, or document to send with this template.'
                          }
                        />
                      )}

                      {Object.keys(templateDraft.params).length > 0 && (
                        <div className="space-y-2 p-3 bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700 rounded-xl">
                          <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                            Fill Template Variables:
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {Object.keys(templateDraft.params).map((paramKey) => (
                              <div key={paramKey}>
                                <label className="block text-[11px] font-medium text-gray-600 dark:text-gray-400 mb-0.5">
                                  Variable {'{{' + paramKey + '}}'}
                                </label>
                                <input
                                  type="text"
                                  placeholder={`Value for {{${paramKey}}}`}
                                  value={templateDraft.params[paramKey] || ''}
                                  onChange={(e) =>
                                    setTemplateDraft({
                                      ...templateDraft,
                                      params: { ...templateDraft.params, [paramKey]: e.target.value },
                                    })
                                  }
                                  className="w-full text-xs rounded-lg border border-gray-200 dark:border-gray-700 px-2.5 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-primary-500"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <TemplateButtonValueFields
                        id="inbox-template"
                        template={selectedTemplate}
                        value={templateDraft.buttonParams}
                        onChange={(buttonParams) => setTemplateDraft({ ...templateDraft, buttonParams })}
                        disabled={isSendingTemplate}
                      />

                      {getCarouselComponent(selectedTemplate) && (
                        <CarouselSendEditor
                          template={selectedTemplate}
                          value={templateDraft.carouselCards}
                          onChange={(carouselCards) => setTemplateDraft({ ...templateDraft, carouselCards })}
                          disabled={isSendingTemplate}
                        />
                      )}

                    </TemplateValues>
                  )}

                  {/* Live WhatsApp Bubble Preview */}
                  <div>
                    <span className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Live WhatsApp Chat Preview:
                    </span>
                    <div className="p-3 bg-[#EFEAE2] dark:bg-gray-900/80 rounded-xl border border-[#D1D7DB] dark:border-gray-700 flex justify-center">
                      <WhatsAppTemplateCard
                        message={{
                          type: 'template',
                          direction: 'outbound',
                          content: {
                            templateName: selectedTemplate.name,
                            templateLanguage: selectedTemplate.language,
                            templateParams: templateDraft.params,
                            headerType: selectedTemplate.components?.find((c) => c.type === 'HEADER')?.format as any,
                            headerValue: templateDraft.media.headerValue?.trim() || undefined,
                            mediaUrl: templateDraft.media.headerValue?.trim() || undefined,
                            bodyText: selectedTemplate.components?.find((c) => c.type === 'BODY')?.text,
                            footerText: selectedTemplate.components?.find((c) => c.type === 'FOOTER')?.text,
                            buttons: (selectedTemplate.components?.find((c) => c.type === 'BUTTONS') as any)?.buttons,
                            buttonParams: templateDraft.buttonParams,
                            filename: templateDraft.media.filename,
                            carouselCards: templateDraft.carouselCards.length > 0 ? templateDraft.carouselCards : undefined,
                          },
                        }}
                        knownTemplates={[selectedTemplate]}
                        isOutbound={true}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" type="button" onClick={() => setIsTemplateModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  type="button"
                  disabled={!selectedTemplate || isLoadingValues || isSendingTemplate}
                  isLoading={isSendingTemplate}
                  onClick={handleSendTemplate}
                  icon={<Send className="w-4 h-4" />}
                >
                  Send Template
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Add Deal Modal */}
      <Modal
        isOpen={isDealModalOpen}
        onClose={() => setIsDealModalOpen(false)}
        title="Create New Deal"
        description="Attach a CRM deal to this contact"
      >
        <form onSubmit={handleCreateDeal} className="space-y-4">
          <Input
            label="Deal Title"
            placeholder="e.g. Enterprise License"
            value={newDealTitle}
            onChange={(e) => setNewDealTitle(e.target.value)}
            required
          />

          <Input
            {...dealValueField}
            type="number"
            value={newDealValue}
            onChange={(e) => setNewDealValue(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
              Stage
            </label>
            <select
              value={newDealStage}
              onChange={(e) => setNewDealStage(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm bg-white"
            >
              <option value="Lead">Lead</option>
              <option value="Qualified">Qualified</option>
              <option value="Proposal">Proposal</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Won">Won</option>
              <option value="Lost">Lost</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button variant="outline" type="button" onClick={() => setIsDealModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Deal
            </Button>
          </div>
        </form>
      </Modal>

      {/* Media Lightbox Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-10 right-0 text-white/80 hover:text-white p-1 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={previewImage}
              alt="Preview"
              className="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="mt-3 flex gap-2">
              <a
                href={previewImage}
                target="_blank"
                rel="noopener noreferrer"
                download
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-lg text-xs font-medium backdrop-blur-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download full size
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
