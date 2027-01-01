// Tenant & User
export interface User {
  id: string;
  tenantId: string;
  email: string;
  name?: string | null;
  role: 'owner' | 'admin' | 'agent' | 'viewer';
  status?: 'active' | 'deactivated' | 'invited';
  lastLoginAt?: string | null;
  createdAt?: string;
  tenantName?: string;
  tenantPlan?: string;
  /** The workspace's currency: INR or USD. */
  currency?: string;
}

export interface UserProfile extends User {}

export interface UpdateProfileData {
  name?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface AuthResponse {
  token: string;
  tenantId: string;
  userId: string;
  role?: string;
  email?: string;
}

// Channel
export type ChannelType = 'whatsapp' | 'telegram' | 'instagram' | 'messenger' | 'webchat';
/** 'disconnected': the workspace disconnected it (history kept, no token); 'disabled': Meta revoked access. */
export type ChannelStatus = 'active' | 'inactive' | 'error' | 'disconnected' | 'disabled';

export interface Channel {
  id: string;
  tenantId?: string;
  tenant_id?: string;
  type: ChannelType;
  displayName?: string;
  display_name?: string;
  externalId?: string;
  external_id?: string;
  status: ChannelStatus;
  defaultFlowId?: string | null;
  default_flow_id?: string | null;
  // Provider / Meta metadata (populated for quick display)
  verifiedName?: string | null;
  verified_name?: string | null;
  displayPhoneNumber?: string | null;
  display_phone_number?: string | null;
  qualityRating?: string | null;
  quality_rating?: string | null;
  nameStatus?: string | null;
  name_status?: string | null;
  codeVerificationStatus?: string | null;
  code_verification_status?: string | null;
  botUsername?: string | null;
  bot_username?: string | null;
  botFirstName?: string | null;
  bot_first_name?: string | null;
  phoneNumberId?: string | null;
  phone_number_id?: string | null;
  wabaId?: string | null;
  waba_id?: string | null;
  messagingLimitTier?: 'TIER_50' | 'TIER_250' | 'TIER_1K' | 'TIER_10K' | 'TIER_100K' | 'TIER_UNLIMITED' | string | null;
  messaging_limit_tier?: 'TIER_50' | 'TIER_250' | 'TIER_1K' | 'TIER_10K' | 'TIER_100K' | 'TIER_UNLIMITED' | string | null;
  // Number health (plan/024): CONNECTED | FLAGGED | RESTRICTED | ..., and when it was last confirmed with Meta
  phoneStatus?: string | null;
  phone_status?: string | null;
  throughputLevel?: string | null;
  throughput_level?: string | null;
  qualityChangedAt?: string | null;
  quality_changed_at?: string | null;
  healthSyncedAt?: string | null;
  health_synced_at?: string | null;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
}

export interface ChannelSettings {
  id: string;
  tenantId: string;
  type: ChannelType;
  displayName: string;
  status: string;
  defaultFlowId: string | null;
  createdAt: string;
  metadata: {
    // WhatsApp Meta fields
    phoneNumberId?: string;
    wabaId?: string;
    verifiedName?: string | null;
    displayPhoneNumber?: string | null;
    businessPhoneNumber?: string | null;
    qualityRating?: 'GREEN' | 'YELLOW' | 'RED' | 'UNKNOWN' | string | null;
    nameStatus?: 'APPROVED' | 'AVAILABLE_WITHOUT_REVIEW' | 'PENDING_REVIEW' | 'DECLINED' | 'EXPIRED' | string | null;
    codeVerificationStatus?: 'VERIFIED' | 'NOT_VERIFIED' | string | null;
    messagingLimitTier?: 'TIER_50' | 'TIER_250' | 'TIER_1K' | 'TIER_10K' | 'TIER_100K' | 'TIER_UNLIMITED' | string | null;
    messaging_limit_tier?: 'TIER_50' | 'TIER_250' | 'TIER_1K' | 'TIER_10K' | 'TIER_100K' | 'TIER_UNLIMITED' | string | null;
    phoneStatus?: string | null;
    throughputLevel?: string | null;
    qualityChangedAt?: string | null;
    healthSyncedAt?: string | null;
    wabaName?: string | null;
    timezoneId?: string | null;
    currency?: string | null;
    onboardedVia?: string | null;
    hasAccessToken?: boolean;
    maskedAccessToken?: string;
    // Telegram fields
    botUsername?: string | null;
    botFirstName?: string | null;
    botId?: string | null;
    hasBotToken?: boolean;
    maskedBotToken?: string;
    webhookSecretToken?: string | null;
  };
}

export interface WhatsAppOnboardingConfig {
  appId: string | null;
  configId: string | null;
  /** Graph API version for FB.init, e.g. "v26.0" (single source: backend META_GRAPH_API_BASE_URL). */
  graphApiVersion?: string;
}

export interface OnboardingCapacity {
  used: number;
  limit: number;
  remaining: number;
  windowDays: number;
}

// WhatsApp Templates
export type TemplateCategory = 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';
export type TemplateHeaderFormat = 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'VIDEO';

export interface TemplateButton {
  type: 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER' | 'COPY_CODE' | string;
  text?: string;
  url?: string;
  phone_number?: string;
  phoneNumber?: string;
  code?: string;
  example?: string | string[];
}

/** One card of a media-card carousel: HEADER (IMAGE/VIDEO) + optional BODY + BUTTONS. */
export interface TemplateCarouselCard {
  components: TemplateComponent[];
}

export interface TemplateComponent {
  type: 'HEADER' | 'BODY' | 'FOOTER' | 'BUTTONS' | 'CAROUSEL';
  format?: 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'VIDEO';
  text?: string;
  example?: {
    header_handle?: string[];
    header_text?: string[];
    body_text?: string[][];
  };
  buttons?: TemplateButton[];
  /** Only for type 'CAROUSEL'. */
  cards?: TemplateCarouselCard[];
  [key: string]: any;
}

/** A card button that needs a value at send time (url suffix) or a payload (quick reply). */
export interface CarouselSendButton {
  /** Position of the button on the template card. */
  index: number;
  subType: 'quick_reply' | 'url';
  param?: string;
  /** Label of a quick-reply button; sent back as the tap's payload. */
  text?: string;
}

/** Value of a website link with {{1}} or of a Copy Code button, by the button's position on the template. */
export interface TemplateButtonValue {
  index: number;
  subType: 'url' | 'copy_code';
  param: string;
}

/** Per-send data for one card of a carousel template: its media, variables and button values. */
export interface CarouselSendCard {
  headerType: 'IMAGE' | 'VIDEO';
  /** Uploaded file; preferred over `headerValue` and re-signed by the backend at send time. */
  mediaStorageKey?: string;
  /** Pasted URL, or a {{variable}} for campaigns and flows. */
  headerValue?: string;
  filename?: string;
  /** Values for the card body's {{1}}, {{2}}… in order. */
  bodyParams?: string[];
  buttons?: CarouselSendButton[];
  /** Signed URL the backend adds to stored messages for display. */
  mediaUrl?: string;
}

/** What a person writes in a template draft. */
export interface TemplateDraftContent {
  name: string;
  language: string;
  category: 'MARKETING' | 'UTILITY';
  components: TemplateComponent[];
  /** Where the values come from; empty while nobody chose them. */
  setup: TemplateMessage | Record<string, never>;
}

export interface TemplateDraftSummary {
  id: string;
  components: TemplateComponent[];
  channelId: string;
  name: string;
  language: string;
  category: 'MARKETING' | 'UTILITY';
  /** `submitting` with a `lastError`: WhatsApp never answered, so the template may or may not exist. */
  status: 'draft' | 'submitting' | 'submitted';
  /** Goes up with every save; saving an older one is refused. */
  version: number;
  lastError: string | null;
  updatedAt: string;
}

export type SavedTemplateDraft = TemplateDraftSummary & TemplateDraftContent;

/** A contact field that a template value can use. */
export interface ContactField {
  /** Null while nobody gave the field a name or default. */
  id: string | null;
  key: string;
  label: string;
  /** Written when a contact has no value; contacts themselves are not changed. */
  defaultValue: string | null;
  builtIn: boolean;
}

export interface ContactFieldCoverage {
  total: number;
  withValue: Record<string, number>;
}

export interface FlowReference {
  id: string;
  name: string;
}

export interface UploadMediaResult {
  success: boolean;
  key: string;
  url: string;
  downloadUrl: string;
  fileUrl: string;
  filename: string;
  contentType: string;
  size: number;
}

export interface WhatsAppTemplate {
  id?: string;
  name: string;
  language?: string;
  status?: 'APPROVED' | 'PENDING' | 'REJECTED' | string;
  category?: 'MARKETING' | 'UTILITY' | 'AUTHENTICATION' | string;
  components: TemplateComponent[];
  /** GREEN | YELLOW | RED | UNKNOWN, from Meta (plan/024). */
  quality_score?: string | null;
  /** Why Meta rejected it; only set while status is REJECTED. */
  rejected_reason?: string | null;
  /** Set when Meta moved the template to another category. */
  previous_category?: string | null;
  /** Where the values come from, as saved by this workspace (plan/034). */
  setup?: TemplateMessage | null;
  /** The same with the fields' defaults filled in, for sending. */
  resolvedSetup?: TemplateMessage | null;
  /** What the setup lacks after the template changed on WhatsApp. */
  setupMissing?: string | null;
  [key: string]: any;
}

/** One entry of the number / template / account health history (plan/024). */
export interface WhatsAppHealthEvent {
  id: string;
  channel_id: string | null;
  subject_type: 'phone' | 'template' | 'account';
  subject_name: string | null;
  field: string;
  old_value: string | null;
  new_value: string | null;
  worsened: boolean;
  source: 'webhook' | 'reconcile' | 'manual';
  reason: string | null;
  created_at: string;
}

export interface WhatsAppHealthEventsResponse {
  events: WhatsAppHealthEvent[];
  limit: number;
  offset: number;
}

/** Payload of the realtime events channel:health and template:health. */
export interface WhatsAppHealthAlert {
  channelId: string | null;
  changes: Array<{
    subjectType: 'phone' | 'template' | 'account';
    subjectName: string | null;
    field: string;
    oldValue: string | null;
    newValue: string | null;
    summary: string;
  }>;
}

// Contact
export interface Contact {
  id: string;
  tenantId?: string;
  tenant_id?: string;
  channelId?: string;
  channel_id?: string;
  channelType?: ChannelType;
  channel?: string;
  externalId?: string;
  external_id?: string; // phone number or telegram chat ID
  /** Messaging consent. 'opted_out' contacts are skipped by campaigns. */
  opt_in_status?: 'opted_in' | 'opted_out' | 'unknown';
  name: string | null;
  email?: string | null;
  attributes?: {
    tags?: string[];
    email?: string;
    [key: string]: any;
  };
  metadata?: Record<string, any>;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
}

export interface ColumnMapping {
  nameColumn?: string;
  phoneColumn?: string;
  emailColumn?: string;
  tagsColumn?: string;
  customFields?: Record<string, string>;
}

export interface SpreadsheetPreview {
  headers: string[];
  previewRows: Record<string, any>[];
  totalRows: number;
  suggestedMapping: {
    nameColumn: string | null;
    phoneColumn: string | null;
    emailColumn: string | null;
    tagsColumn: string | null;
    customFields: Record<string, string>;
  };
}

export interface ImportContactsResult {
  success: boolean;
  total: number;
  imported: number;
  updated: number;
  errors: string[];
}

// Conversation
export type ConversationStatus = 'open' | 'pending' | 'closed';

/** A support team conversations can be routed to (e.g. "Support", "Sales"). */
/** Workspace routing settings. */
export interface TeamSettings {
  /** When on, a flow hand-off goes to the least busy agent instead of waiting in Pending. */
  autoAssignEnabled: boolean;
}

/** What a webchat visitor may know about who is answering them. */
export interface VisitorHandoffState {
  state: 'bot' | 'waiting' | 'active';
  agentFirstName: string | null;
}

/** Counts for the sidebar badge. */
export interface ConversationCounts {
  pending: number;
  unassigned: number;
  mine: number;
  /** Pending cases for this user: assigned to them, or waiting with no agent in no team / one of their teams. */
  waitingForMe: number;
}

/** Payload of the `conversation:handoff` realtime event. */
export interface HandoffEvent {
  conversationId: string;
  contactName: string | null;
  reason: string | null;
  priority: HandoffPriority;
  assignedAgentUserId: string | null;
  assignedTeamId: string | null;
  handoffAt: string | null;
}

export interface Team {
  id: string;
  name: string;
  description: string | null;
  memberIds: string[];
  created_at?: string;
}

/** Filters the inbox list is fetched with; resolved on the server. */
export interface ConversationListParams {
  status?: ConversationStatus;
  /** 'me', 'unassigned' or a user id */
  assignedTo?: string;
  /** A team id, or 'mine' for any team the caller belongs to. */
  teamId?: string;
  /** Only this contact's conversations. */
  contactId?: string;
}

export interface SessionWindow {
  isOpen: boolean;
  expiresAt: string | null;
  secondsRemaining: number;
  isExpired: boolean;
  lastInboundAt: string | null;
}

export interface Conversation {
  id: string;
  tenantId?: string;
  tenant_id?: string;
  channelId?: string;
  channel_id?: string;
  channelType?: ChannelType;
  channel_type?: ChannelType;
  channelDisplayName?: string;
  channel_display_name?: string;
  contactId?: string;
  contact_id?: string;
  contactName?: string | null;
  contact_name?: string | null;
  contactExternalId?: string;
  contact_external_id?: string;
  assignedAgentUserId?: string | null;
  assigned_agent_id?: string | null;
  assignedAgentName?: string | null;
  assignedTeamId?: string | null;
  assignedTeamName?: string | null;
  /** True while a human owns the case; the flow engine stays out of it. */
  botPaused?: boolean;
  /** Set when a flow handed the case to a human. */
  handoffAt?: string | null;
  handoffReason?: string | null;
  handoffPriority?: HandoffPriority | null;
  handoffFlowName?: string | null;
  /** Variables the flow collected; only present on the single-conversation detail response. */
  handoffContext?: Record<string, string | number | boolean> | null;
  status: ConversationStatus;
  lastMessageAt?: string | null;
  last_message_at?: string | null;
  lastInboundAt?: string | null;
  last_inbound_at?: string | null;
  sessionWindow?: SessionWindow;
  session_window?: SessionWindow;
  lastMessageText?: string;
  last_message_text?: string;
  flowId?: string | null;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
}

// Message
export type MessageDirection = 'inbound' | 'outbound';
export type MessageStatus = 'received' | 'sent' | 'delivered' | 'read' | 'failed';

export interface Message {
  _id?: string;
  id?: string;
  tenantId?: string;
  tenant_id?: string;
  conversationId?: string;
  conversation_id?: string;
  channelId?: string;
  direction: MessageDirection;
  type?: string;
  senderType?: 'customer' | 'agent' | 'bot' | 'system';
  senderUserId?: string;
  text?: string;
  /** One line for the conversation list; for a template the text the customer received. */
  preview?: string;
  mediaUrl?: string;
  mediaType?: string;
  mediaStorageKey?: string;
  content?: Record<string, any>;
  raw?: Record<string, any>;
  status?: MessageStatus;
  errorCode?: string;
  errorMessage?: string;
  error_code?: string;
  error_message?: string;
  createdAt?: string;
  created_at?: string;
  sentAt?: string;
  sent_at?: string;
}

// Flow Engine & Visual Graph Canvas
export type FlowNodeType =
  | 'message'
  | 'input'
  | 'condition'
  | 'action'
  | 'template'
  | 'wait'
  | 'ai_agent'
  | 'intent_router'
  | 'handoff'
  | 'end';

export interface NodePort {
  id: string;
  label?: string;
  next?: string;
}

export interface RetryConfig {
  maxRetries?: number;
  delaySeconds?: number;
}

export interface NodePosition {
  x: number;
  y: number;
}

export interface FlowEdge {
  id: string;
  source: string;
  sourceHandle?: string;
  target: string;
  targetHandle?: string;
  label?: string;
}

export interface MessageNode {
  id: string;
  type: 'message';
  text: string;
  waitForDelivery?: boolean;
  onDelivered?: string;
  onFailed?: string;
  retryConfig?: RetryConfig;
  next?: string;
  ports?: NodePort[];
  position?: NodePosition;
}

export interface InputNode {
  id: string;
  type: 'input';
  prompt: string;
  saveAs: string;
  next?: string;
  ports?: NodePort[];
  position?: NodePosition;
}

export interface ConditionBranch {
  equals: string;
  next: string;
}

export interface ConditionNode {
  id: string;
  type: 'condition';
  variable: string;
  branches: ConditionBranch[];
  default?: string;
  ports?: NodePort[];
  position?: NodePosition;
}

export interface ActionNode {
  id: string;
  type: 'action';
  action: 'webhook';
  url: string;
  next?: string;
  onSuccess?: string;
  onFailure?: string;
  ports?: NodePort[];
  position?: NodePosition;
}

export interface TemplateButtonAction {
  buttonText: string;
  next: string;
}

export interface TemplateNode {
  id: string;
  type: 'template';
  templateName: string;
  language?: string;
  /** Uses the values saved with the template, read at every send; the node then has none of its own. */
  useTemplateSetup?: boolean;
  templateParams?: Record<string, string>;
  headerType?: 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'VIDEO';
  headerValue?: string;
  mediaStorageKey?: string;
  filename?: string;
  buttonParams?: TemplateButtonValue[];
  /** Per-card media, variables and button values when the template is a carousel. */
  carouselCards?: CarouselSendCard[];
  buttons?: TemplateButtonAction[];
  waitForDelivery?: boolean;
  onDelivered?: string;
  onFailed?: string;
  retryConfig?: RetryConfig;
  saveAs?: string;
  next?: string;
  ports?: NodePort[];
  position?: NodePosition;
}

export interface WaitNode {
  id: string;
  type: 'wait';
  duration: number;
  durationUnit?: 'seconds' | 'minutes' | 'hours' | 'days';
  next?: string;
  ports?: NodePort[];
  position?: NodePosition;
}

export interface AIAgentNode {
  id: string;
  type: 'ai_agent';
  knowledgeBaseId?: string;
  queryVariable?: string;
  prompt?: string;
  saveResponseAs?: string;
  saveAs?: string;
  sendImmediately?: boolean;
  fallbackThreshold?: number;
  onFallback?: string;
  next?: string;
  ports?: NodePort[];
  position?: NodePosition;
}

export interface IntentRouterNode {
  id: string;
  type: 'intent_router';
  inputVariable?: string;
  branches: { intent: string; next: string }[];
  default?: string;
  saveIntentAs?: string;
  saveSentimentAs?: string;
  ports?: NodePort[];
  position?: NodePosition;
}

export type HandoffPriority = 'normal' | 'high' | 'urgent';
/** 'default' follows the workspace auto-assign switch; the others override it for this node. */
export type HandoffAssignMode = 'default' | 'auto' | 'none';

export interface HandoffNode {
  id: string;
  type: 'handoff';
  /** Support team the case is routed to (also the pool for auto-assign). */
  teamId?: string;
  /** A specific agent; always wins over auto-assign. */
  agentUserId?: string;
  assignMode?: HandoffAssignMode;
  /** Sent to the customer at hand-off; supports {{variables}}. */
  customerMessage?: string;
  /** Shown to agents in the inbox. */
  reason?: string;
  priority?: HandoffPriority;
  /** Resume the bot if nobody has taken the case after this many minutes (0 = never). */
  timeoutMinutes?: number;
  /** Sent to the customer when the timeout resumes the bot. */
  timeoutMessage?: string;
  ports?: NodePort[];
  position?: NodePosition;
}

export interface EndNode {
  id: string;
  type: 'end';
  ports?: NodePort[];
  position?: NodePosition;
}

export type FlowNode =
  | MessageNode
  | InputNode
  | ConditionNode
  | ActionNode
  | TemplateNode
  | WaitNode
  | AIAgentNode
  | IntentRouterNode
  | HandoffNode
  | EndNode;

export interface FlowDefinition {
  entryNodeId: string;
  nodes: FlowNode[];
  edges?: FlowEdge[];
}

export interface Flow {
  id: string;
  tenant_id?: string;
  tenantId?: string;
  name: string;
  status: 'draft' | 'published';
  /** Number of the LIVE version; `definition` is the live (published) graph. */
  version: number;
  definition: FlowDefinition;
  /** Unpublished edits (null/absent = none). The editor opens this when present. */
  draft_definition?: FlowDefinition | null;
  draft_updated_at?: string | null;
  /** True when a draft exists and differs from the live graph. */
  has_draft?: boolean;
  publishedAt?: string | null;
  published_at?: string | null;
  deletedAt?: string | null;
  deleted_at?: string | null;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
}

export interface FlowVersionSummary {
  version: number;
  note: string | null;
  published_by_email: string | null;
  created_at: string;
}

export interface FlowVersion extends FlowVersionSummary {
  definition: FlowDefinition;
}

export interface FlowVersionsPage {
  versions: FlowVersionSummary[];
  total: number;
  limit: number;
  offset: number;
}

// CRM Deal
export interface Deal {
  id: string;
  tenantId: string;
  contactId: string;
  contactName?: string | null;
  contactExternalId?: string | null;
  title: string;
  stage: string;
  value: number;
  createdAt: string;
  updatedAt: string;
}

export interface PipelineSummary {
  stage: string;
  count: number;
  totalValue: number;
}

// Marketing Campaign
export type CampaignType = 'broadcast' | 'drip' | 'flow';
export type CampaignStatus =
  | 'draft'
  | 'sending'
  | 'paused'
  | 'cancelled'
  | 'completed'
  | 'partially_failed'
  | 'failed';

/** Answer to launching a campaign: `queued` for a broadcast or flow, `started` and `scheduled` for a drip. */
export interface CampaignSendResult {
  sent: number;
  failed: number;
  queued?: number;
  started?: boolean;
  scheduled?: number;
}

export interface BroadcastDefinition {
  text?: string;
  flowId?: string;
  tags?: string[];
  templateName?: string;
  templateLanguage?: string;
  templateParams?: Record<string, string>;
  headerType?: 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'VIDEO';
  headerValue?: string;
  mediaStorageKey?: string;
  filename?: string;
  buttonParams?: TemplateButtonValue[];
  /** Per-card media, variables and button values when the template is a carousel. */
  carouselCards?: CarouselSendCard[];
}

export interface FlowCampaignDefinition {
  flowId: string;
  tags?: string[];
}

/** An approved WhatsApp template with its values, e.g. params { "1": "{{name|there}}" }. */
export interface TemplateMessage {
  name: string;
  language?: string;
  params?: Record<string, string>;
  headerType?: 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'VIDEO';
  headerValue?: string;
  mediaStorageKey?: string;
  filename?: string;
  buttonParams?: TemplateButtonValue[];
  carouselCards?: CarouselSendCard[];
}

/** Holds either `text` or `template`; WhatsApp drips need a template in every step. */
export interface DripStep {
  delayHours: number;
  text?: string;
  template?: TemplateMessage;
}

/** Who a campaign goes to; the server works out the contacts. */
export type CampaignAudience =
  | { mode: 'all' }
  | { mode: 'tags'; tags: string[] }
  | { mode: 'manual'; contactIds: string[] };

export interface AudienceSummary {
  total: number;
  optedIn: number;
  unknown: number;
  optedOut: number;
}

export interface DripDefinition {
  steps: DripStep[];
}

export interface Campaign {
  id: string;
  tenant_id?: string;
  tenantId?: string;
  channel_id?: string;
  channelId?: string;
  channel_type?: string;
  channelType?: string;
  channel_display_name?: string;
  channelDisplayName?: string;
  name: string;
  type: CampaignType;
  status: CampaignStatus;
  definition: BroadcastDefinition | DripDefinition | FlowCampaignDefinition;
  /** Set in the answer to creating a campaign when the draft could not be sent as it is. */
  launch_problem?: string;
  total_recipients?: number;
  totalRecipients?: number;
  /** Accepted by the provider, delivery receipt still pending */
  sent_count?: number;
  sentCount?: number;
  delivered_count?: number;
  deliveredCount?: number;
  read_count?: number;
  readCount?: number;
  completed_count?: number;
  completedCount?: number;
  failed_count?: number;
  failedCount?: number;
  pending_count?: number;
  pendingCount?: number;
  flow_name?: string;
  flowName?: string;
  flow_status?: string;
  flowStatus?: string;
  targetContactIds?: string[];
  tags?: string[];
  flowId?: string;
  message?: string;
  steps?: DripStep[];
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}

export type CampaignRecipientStatus = 'pending' | 'processing' | 'sent' | 'delivered' | 'read' | 'failed' | 'completed';

export interface CampaignRecipient {
  id: string;
  campaign_id: string;
  campaignId?: string;
  contact_id: string;
  contactId?: string;
  status: CampaignRecipientStatus;
  current_step: number;
  currentStep?: number;
  /** Drip only: number of steps in the sequence */
  steps_total?: number;
  next_send_at: string;
  nextSendAt?: string;
  last_error: string | null;
  lastError?: string | null;
  error_code?: string | null;
  delivered_at?: string | null;
  read_at?: string | null;
  failed_at?: string | null;
  updated_at: string;
  updatedAt?: string;
  contact_name?: string | null;
  contactName?: string | null;
  contact_external_id?: string;
  contactExternalId?: string;
  contact_email?: string | null;
  contactEmail?: string | null;
  contact_attributes?: Record<string, any>;
  contactAttributes?: Record<string, any>;
  conversation_id?: string | null;
  conversationId?: string | null;
}

export interface CampaignMetrics {
  totalRecipients: number;
  /** Accepted by the provider, awaiting a delivery receipt */
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  completedCount: number;
  /** Confirmed delivered by the provider (delivered + read) */
  deliveredTotal: number;
  /** Accepted by the provider at all (sent + delivered + read + completed) */
  acceptedTotal: number;
  failedCount: number;
  pendingCount: number;
  /** % confirmed delivered */
  deliveryRate: number;
  /** % accepted by the provider */
  acceptedRate: number;
  failureRate: number;
  pendingRate: number;
}

export interface CampaignAnalytics {
  campaign: Campaign;
  metrics: CampaignMetrics;
  statusBreakdown: Array<{ status: string; count: number }>;
  stepBreakdown: Array<{ step: number; count: number }>;
  /** Drip only: per step, how many recipients received it, are waiting for it, or failed on it */
  dripProgress?: Array<{ stepIndex: number; sent: number; waiting: number; failed: number }>;
  /** Drip only: total step messages accepted by the provider across all recipients */
  messagesSent?: number;
  /** Drip only: heartbeat of the background scheduler that sends the steps */
  scheduler?: {
    intervalMs: number;
    lastRunAt: string | null;
    lastSuccessAt: string | null;
    lastError: string | null;
    lastProcessed: number;
    lastFailed: number;
  };
  /** Why messages failed, most common first */
  failureReasons?: Array<{ errorCode: string | null; reason: string; count: number }>;
}

// Search
export interface SearchResults {
  messages: Array<{
    id: string;
    conversationId: string;
    text: string;
    direction: MessageDirection;
    createdAt: string | null;
  }>;
  contacts: Array<{
    id: string;
    name: string | null;
    externalId: string;
    channelType: ChannelType;
    channelName: string | null;
  }>;
}

// Deep link / QR
export interface DeepLinkResponse {
  link: string;
  qrCodeDataUrl: string;
}

// Commerce & Products
export interface Product {
  id: string;
  tenantId?: string;
  tenant_id?: string;
  name: string;
  sku: string;
  description?: string | null;
  price: number;
  currency: string;
  images: string[];
  category?: string | null;
  isAvailable?: boolean;
  is_available?: boolean;
  stockQuantity?: number;
  stock_quantity?: number;
  metadata?: Record<string, any>;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
}

export interface OrderItem {
  productId?: string;
  product_id?: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  unit_price?: number;
  total: number;
}

export type OrderStatus = 'pending' | 'paid' | 'processing' | 'shipped' | 'completed' | 'cancelled' | 'refunded';
export type PaymentStatus = 'pending' | 'authorized' | 'captured' | 'paid' | 'unpaid' | 'failed' | 'refunded';
export type PaymentGateway = 'razorpay' | 'stripe' | 'whatsapp_pay' | 'manual';

export interface Order {
  id: string;
  tenantId?: string;
  tenant_id?: string;
  contactId?: string;
  contact_id?: string;
  contactName?: string | null;
  contact_name?: string | null;
  contactExternalId?: string | null;
  contact_external_id?: string | null;
  conversationId?: string | null;
  conversation_id?: string | null;
  orderNumber?: string;
  order_number?: string;
  status: OrderStatus;
  currency: string;
  totalAmount?: number;
  total_amount?: number;
  items: OrderItem[];
  shippingAddress?: Record<string, any> | null;
  shipping_address?: Record<string, any> | null;
  paymentStatus?: PaymentStatus;
  payment_status?: PaymentStatus;
  paymentMethod?: string | null;
  payment_method?: string | null;
  paymentLink?: string | null;
  payment_link?: string | null;
  metadata?: Record<string, any>;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
}

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  paidOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  /** Counts an order once, also when it is both paid and completed. */
  paidOrFulfilledOrders: number;
  revenueByCurrency: { currency: string; amount: number }[];
}

export interface PaymentTransaction {
  id: string;
  tenantId?: string;
  tenant_id?: string;
  orderId?: string;
  order_id?: string;
  gateway: PaymentGateway;
  gatewayOrderId?: string | null;
  gateway_order_id?: string | null;
  gatewayPaymentId?: string | null;
  gateway_payment_id?: string | null;
  amount: number;
  currency: string;
  status: 'created' | 'success' | 'failed' | 'refunded';
  rawResponse?: Record<string, any>;
  raw_response?: Record<string, any>;
  createdAt?: string;
  created_at?: string;
}

// AI Knowledge Base & RAG Vector Store
export interface KnowledgeBase {
  id: string;
  tenantId?: string;
  tenant_id?: string;
  name: string;
  /** `offline` is an old choice without AI: it gives an error until a model is chosen. */
  provider?: 'auto' | 'anthropic' | 'openai' | 'offline';
  model?: string;
  description?: string | null;
  embeddingModel?: string;
  embedding_model?: string;
  vectorDimension?: number;
  vector_dimension?: number;
  docCount?: number;
  doc_count?: number;
  documentCount?: number;
  chunkCount?: number;
  chunk_count?: number;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
}

export interface KnowledgeDocument {
  id: string;
  knowledgeBaseId?: string;
  knowledge_base_id?: string;
  title: string;
  sourceType?: 'text' | 'pdf' | 'markdown' | 'url';
  source_type?: 'text' | 'pdf' | 'markdown' | 'url';
  content?: string;
  metadata?: Record<string, any>;
  chunkCount?: number;
  chunk_count?: number;
  status?: 'ready' | 'processing' | 'error';
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
}

export interface KnowledgeChunk {
  id: string;
  documentId?: string;
  document_id?: string;
  knowledgeBaseId?: string;
  knowledge_base_id?: string;
  chunkIndex?: number;
  chunk_index?: number;
  content: string;
  tokenCount?: number;
  token_count?: number;
  similarity?: number;
  createdAt?: string;
  created_at?: string;
}

export interface KnowledgeBaseStats {
  totalBases: number;
  totalDocuments: number;
  totalChunks: number;
  totalQueries: number;
}

// AI Copilot & Inbox Assistant
export interface ReplySuggestion {
  text: string;
  confidence: number;
  category: 'direct_resolution' | 'clarification' | 'closing' | 'general';
}

export interface CopilotSuggestionsResponse {
  suggestions: ReplySuggestion[];
  contextSummary?: string;
}

export interface ConversationSummary {
  summary: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'urgent' | 'mixed';
  intent?: string;
  mainIntent?: string;
  keyPoints: string[];
  suggestedAction?: string;
  actionItems?: string[];
}

export interface RephraseResult {
  rephrased: string;
  originalText?: string;
  tone?: string;
}

export interface IntentClassification {
  intent: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'urgent';
  confidence: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  entities?: Record<string, any>;
}

export interface RAGQueryResult {
  answer: string;
  /** False when the documents do not answer the question. */
  isAnswered: boolean;
  confidence: number;
  sources: Array<{
    documentTitle: string;
    snippet: string;
    similarityScore: number;
  }>;
  latencyMs: number;
}

export interface AILogEntry {
  id: string;
  tenant_id: string;
  feature: string;
  model: string;
  provider: string;
  prompt_tokens: number;
  completion_tokens: number;
  latency_ms: number;
  metadata: Record<string, any>;
  created_at: string;
}

// Phase 7: Scale, Security, Multi-Tenant Compliance & Organization Settings
export type UserRole = "owner" | "admin" | "agent" | "viewer";
export type UserStatus = "active" | "deactivated" | "invited";

export interface TeamMember {
  id: string;
  tenant_id?: string;
  tenantId?: string;
  email: string;
  name: string | null;
  role: UserRole;
  status: UserStatus;
  last_login_at?: string | null;
  lastLoginAt?: string | null;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}

export interface ApiKey {
  id: string;
  tenant_id?: string;
  tenantId?: string;
  name: string;
  key_prefix?: string;
  keyPrefix?: string;
  scopes: string[];
  last_used_at?: string | null;
  lastUsedAt?: string | null;
  expires_at?: string | null;
  expiresAt?: string | null;
  created_by?: string | null;
  createdBy?: string | null;
  is_active?: boolean;
  isActive?: boolean;
  created_at?: string;
  createdAt?: string;
}

export interface CreatedApiKeyResult extends ApiKey {
  secretKey: string;
}

/** One currency's price for a plan. */
export interface PlanPrice {
  currency: string;
  priceMonthly: number;
  priceYearly: number;
  isActive: boolean;
}

/** Gated features a plan can include (plan/017 Phase 4). */
export interface PlanFeatureFlags {
  ai_copilot: boolean;
  api_keys: boolean;
  audit_compliance: boolean;
  teams_roles: boolean;
}

export interface PlanConfig {
  id: string;
  name: string;
  description: string;
  /** Price in `currency`, which is the workspace's billing currency. */
  priceMonthly: number;
  priceYearly?: number;
  currency?: string;
  /** False when the plan has no price in the workspace's currency: it cannot be bought. */
  priceAvailable?: boolean;
  prices?: PlanPrice[];
  maxChannels: number;
  maxContacts: number;
  maxMonthlyMessages: number;
  maxMonthlyAiQueries: number;
  features: string[];
  /** The gated features this plan includes. */
  featureFlags?: PlanFeatureFlags;
  badgeText?: string | null;
}

/** Price breakdown the server computed for a checkout (prices are exclusive of tax). */
export interface CheckoutBreakdown {
  subtotal: number;
  taxAmount: number;
  /** Percent; 0 when no tax applies. */
  taxRate: number;
  taxLabel: string | null;
}

export interface CheckoutSessionResponse extends CheckoutBreakdown {
  /** The payment provider's session id (also what the browser returns with after paying). */
  sessionId: string;
  checkoutUrl?: string;
  /** Chosen by the server from the billing currency; "free" when a free plan was activated at once. */
  gateway: 'stripe' | 'razorpay' | 'sandbox' | 'free';
  planId: string;
  planName: string;
  /** What is charged now: the invoice total minus any upgrade credit (and at every renewal when `autoRenew`). */
  amount: number;
  /** The full invoice for the new plan. Equals `amount` unless an upgrade credit is applied. */
  invoiceTotal: number;
  /** An upgrade: the unused time of the current plan, credited by a credit note issued with the new invoice. */
  credit: { total: number; subtotal: number; tax: number; invoiceNumber: string; unusedDays: number } | null;
  currency: string;
  billingCycle: 'monthly' | 'yearly';
  /** True when the plan renews by itself every cycle until cancelled. */
  autoRenew: boolean;
  isFree: boolean;
  isSandbox: boolean;
  notes?: string;
  /** Present when a free plan was activated immediately. */
  activated?: Pick<SubscriptionPaymentResult, 'payment' | 'subscription'>;
}

/** What an upgrade would cost right now: the new plan, the credit for the unused time of the current plan, the rest. */
export interface UpgradeQuote {
  currency: string;
  planId: string;
  planName: string;
  billingCycle: 'monthly' | 'yearly';
  subtotal: number;
  taxAmount: number;
  taxRate: number;
  taxLabel: string | null;
  /** The full invoice for the new plan (subtotal + tax). */
  invoiceTotal: number;
  credit: {
    invoiceNumber: string;
    unusedDays: number;
    periodEnd: string;
    subtotal: number;
    tax: number;
    total: number;
  } | null;
  /** What is charged now. */
  payable: number;
  /** Why the change is not possible right now (null when it is). */
  blocked: { reason: 'lower_plan' | 'credit_exceeds_price'; message: string; activeUntil: string } | null;
}

/** A credit note: reduces an invoice (a refund, or the credit of an upgrade). */
export interface CreditNoteRecord {
  id: string;
  creditNoteNumber: string;
  invoiceId: string;
  invoiceNumber: string;
  appliedToInvoiceNumber: string | null;
  kind: 'upgrade_credit' | 'refund' | 'cancellation' | 'correction';
  reason: string;
  currency: string;
  subtotal: number;
  taxAmount: number;
  total: number;
  issuedAt: string;
  hasPdf: boolean;
}

/** The workspace's auto-renewing subscription. */
export interface SubscriptionSummary {
  id: string;
  status: 'active' | 'past_due' | 'cancelled' | 'expired';
  planId: string;
  planName: string;
  billingCycle: 'monthly' | 'yearly';
  currency: string;
  /** What each renewal charges (tax included). */
  amount: number;
  subtotal: number;
  taxAmount: number;
  taxRate: number;
  gateway: 'stripe' | 'razorpay' | 'sandbox';
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  /** Cancelled by the customer: nothing renews, the plan stays active until `currentPeriodEnd`. */
  cancelAtPeriodEnd: boolean;
  /** Card (Stripe) subscriptions can open a hosted page to change the card. */
  canManageCard: boolean;
}

/** Where a checkout stands; the plan only changes once the provider confirms the payment. */
export interface CheckoutStatusResponse {
  status: 'pending' | 'paid' | 'failed' | 'expired';
  sessionId: string;
  planId: string;
  billingCycle: string;
  currency: string;
  amount: number;
  autoRenew?: boolean;
  message: string;
  payment?: SubscriptionPaymentResult['payment'];
  subscription?: SubscriptionPaymentResult['subscription'];
}

export interface SubscriptionPaymentResult {
  success: boolean;
  message: string;
  payment?: {
    id: string;
    invoiceNumber: string;
    amount: number;
    currency: string;
    billingCycle: string;
    paymentMethod: string;
    status: string;
    periodStart: string;
    periodEnd: string;
    createdAt: string;
    planName?: string;
    subtotal?: number;
    taxAmount?: number;
    taxRate?: number;
    taxLabel?: string | null;
  };
  subscription?: {
    tenantId: string;
    planId: string;
    planName: string;
    planStatus: string;
    planExpiresAt: string | null;
    maxChannels: number;
    maxContacts: number;
    maxMonthlyMessages: number;
    maxMonthlyAiQueries: number;
  };
}

export interface UsageMetric {
  used: number;
  limit: number;
  percentage: number;
  unit: string;
}

export interface InvoiceRecord {
  id: string;
  tenantId: string;
  tenantName: string;
  planId: string;
  planName: string;
  amount: number;
  currency: string;
  billingCycle: string;
  paymentMethod: string;
  transactionReference: string | null;
  status: string;
  invoiceNumber: string;
  periodStart: string;
  periodEnd: string;
  notes: string | null;
  /** Before tax; `amount` is the total charged. */
  subtotal?: number;
  taxAmount?: number;
  taxRate?: number;
  taxLabel?: string | null;
  buyerTaxId?: string | null;
  sellerTaxId?: string | null;
  /** The tax split (they add up to `taxAmount`). */
  cgstAmount?: number;
  sgstAmount?: number;
  igstAmount?: number;
  placeOfSupply?: string | null;
  /** null = a legacy receipt issued before GST tax invoices. */
  supplyType?: 'b2b' | 'b2c' | 'export' | null;
  /** True once the invoice PDF has been created. */
  hasPdf?: boolean;
  emailStatus?: 'none' | 'pending' | 'sent' | 'failed';
  createdAt: string;
}

export interface WorkspaceUsageSummary {
  tenantId: string;
  tenantName: string;
  planId: string;
  planName: string;
  planStatus: string;
  planExpiresAt?: string | null;
  billingCycleEnd: string;
  billingCountry?: string | null;
  billingCurrency?: string;
  /** True after the first paid payment: the country/currency can then only be changed by support. */
  currencyLocked?: boolean;
  /** Tax added on top of plan prices for this workspace (GST for India). */
  tax?: { ratePercent: number; label: string | null };
  /** What the current plan includes, and whether the server enforces plan limits (off | warn | enforce). */
  features?: PlanFeatureFlags;
  enforcement?: 'off' | 'warn' | 'enforce';
  metrics: {
    channels: UsageMetric;
    contacts: UsageMetric;
    monthlyMessages: UsageMetric;
    monthlyAiQueries: UsageMetric;
  };
  stats: {
    totalConversations: number;
    totalDealsCount: number;
    totalDealsValue: number;
    activeAgentsCount: number;
  };
  availablePlans: PlanConfig[];
}

export interface BillingProfile {
  country: string | null;
  currency: string;
  taxId: string | null;
  name: string | null;
  address: Record<string, string> | null;
  /** GST state code (place of supply); required to pay in INR. */
  stateCode: string | null;
  currencyLocked: boolean;
}

export interface AuditLogEntry {
  id: string;
  tenant_id?: string;
  tenantId?: string;
  user_id?: string | null;
  userId?: string | null;
  user_email?: string | null;
  userEmail?: string | null;
  action: string;
  resource_type: string;
  resourceType?: string;
  resource_id?: string | null;
  resourceId?: string | null;
  details: Record<string, any>;
  ip_address?: string | null;
  ipAddress?: string | null;
  created_at: string;
  createdAt?: string;
}

export interface AuditLogsResponse {
  total: number;
  limit: number;
  offset: number;
  logs: AuditLogEntry[];
}

export interface ContactDataExportBundle {
  exportMetadata: {
    exportDate: string;
    tenantId: string;
    contactId: string;
    requestedBy: string | null;
    legalBasis: string;
  };
  contact: any;
  conversations: any[];
  messages: any[];
  deals: any[];
  orders: any[];
}

// Phase 8: Advanced Analytics, Real-Time WebSockets & Outgoing Webhooks
export interface AnalyticsOverview {
  totalMessages: number;
  inboundMessages: number;
  outboundMessages: number;
  totalConversations: number;
  openConversations: number;
  closedConversations: number;
  totalContacts: number;
  totalRevenue: number;
  /** In whole units (rupees, dollars), largest first. Empty without paid orders. */
  revenueByCurrency: { currency: string; amount: number }[];
  totalOrders: number;
  paidOrders: number;
  channelDistribution: { channelType: string; count: number }[];
}

export interface AgentScorecardEntry {
  userId: string;
  name: string;
  email: string;
  role: string;
  assignedConversations: number;
  resolvedConversations: number;
  avgFirstResponseSeconds: number;
  avgResolutionSeconds: number;
}

export interface SlaPerformanceMetrics {
  avgFirstResponseSeconds: number;
  avgResolutionSeconds: number;
  slaBreachCount: number;
  slaComplianceRate: number;
  respondedCount: number;
  totalResolvedCount: number;
  agentScorecard: AgentScorecardEntry[];
}

export interface TrafficHeatmapCell {
  dayOfWeek: number; // 0=Sun, 6=Sat
  hourOfDay: number; // 0-23
  count: number;
}

export interface FunnelStage {
  stage: string;
  count: number;
  conversionRate: number;
  dropoffRate: number;
}

export interface WebhookSubscription {
  id: string;
  tenant_id?: string;
  tenantId?: string;
  name: string;
  url: string;
  secret: string;
  events: string[];
  is_active: boolean;
  failure_count: number;
  last_triggered_at: string | null;
  last_status_code: number | null;
  created_at: string;
  updated_at: string;
}

export interface WebhookDeliveryLog {
  id: string;
  tenant_id: string;
  subscription_id: string;
  event: string;
  payload: any;
  response_status: number | null;
  response_body: string | null;
  duration_ms: number;
  attempt: number;
  status: 'success' | 'failed' | 'retrying';
  created_at: string;
}

export interface RealtimeMessageEvent<T = any> {
  event: string;
  data: T;
  tenantId: string;
  targetUserId?: string;
  conversationId?: string;
  timestamp: string;
}

export type NotificationType = 'message' | 'conversation' | 'campaign' | 'system' | 'deal' | 'channel';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  link?: string;
  channelType?: string;
  meta?: Record<string, any>;
}

// Support & Helpdesk Ticketing (Tenant)
export interface SupportTicketMessage {
  id: string;
  ticketId: string;
  senderType: 'user' | 'platform_staff';
  senderId?: string;
  senderName?: string;
  senderEmail?: string;
  message: string;
  attachments?: Array<{ url: string; filename: string; size?: number }>;
  createdAt: string;
}

export interface SupportTicketSummary {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'pending_customer' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt: string;
  lastReplyAt?: string;
  messageCount: number;
}

export interface SupportTicketDetail extends SupportTicketSummary {
  messages: SupportTicketMessage[];
}

// Live Webchat Widget Types
export interface WebchatBusinessHours {
  enabled: boolean;
  timezone?: string;
  schedule?: Record<
    string,
    {
      start: string;
      end: string;
      enabled: boolean;
    }
  >;
}

export interface WebchatWidget {
  id: string;
  tenantId: string;
  channelId: string;
  widgetKey: string;
  title: string;
  subtitle: string;
  primaryColor: string;
  greetingMessage: string;
  placeholderText: string;
  launcherText: string;
  launcherIcon: string;
  position: "bottom-right" | "bottom-left";
  requireEmail: boolean;
  requireName: boolean;
  allowedOrigins: string[];
  isActive: boolean;
  showAgentAvatar: boolean;
  offlineMessage: string;
  businessHours: WebchatBusinessHours;
  createdAt: string;
  updatedAt: string;
  displayName?: string;
  channelDisplayName?: string;
  defaultFlowId?: string | null;
  channel?: Channel;
}

export interface PublicWidgetConfig {
  widgetKey: string;
  title: string;
  subtitle: string;
  primaryColor: string;
  greetingMessage: string;
  placeholderText: string;
  launcherText: string;
  launcherIcon: string;
  position: "bottom-right" | "bottom-left";
  requireEmail: boolean;
  requireName: boolean;
  isActive: boolean;
  showAgentAvatar: boolean;
  offlineMessage: string;
  isOnline: boolean;
  allowedOrigins: string[];
}

export interface VisitorSessionInitResponse {
  token: string;
  visitorSessionId: string;
  conversationId: string;
  contactId: string;
  contactName: string;
  isOnline: boolean;
  greetingMessage: string;
  offlineMessage: string;
  messages: Message[];
}
