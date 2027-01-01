import { apiClient } from './client';
import type {
  AuthResponse,
  User,
  UserProfile,
  UpdateProfileData,
  Channel,
  ChannelSettings,
  ChannelType,
  WhatsAppOnboardingConfig,
  OnboardingCapacity,
  WhatsAppTemplate,
  WhatsAppHealthEventsResponse,
  ContactField,
  ContactFieldCoverage,
  FlowReference,
  SavedTemplateDraft,
  TemplateDraftContent,
  TemplateDraftSummary,
  TemplateMessage,
  Contact,
  ColumnMapping,
  SpreadsheetPreview,
  ImportContactsResult,
  Conversation,
  ConversationListParams,
  ConversationStatus,
  ConversationCounts,
  Team,
  TeamSettings,
  VisitorHandoffState,
  Message,
  Flow,
  FlowDefinition,
  FlowVersion,
  FlowVersionsPage,
  Deal,
  PipelineSummary,
  AudienceSummary,
  Campaign,
  CampaignAudience,
  CampaignRecipient,
  CampaignAnalytics,
  CampaignSendResult,
  SearchResults,
  DeepLinkResponse,
  Product,
  Order,
  OrderStats,
  PaymentTransaction,
  KnowledgeBase,
  KnowledgeDocument,
  KnowledgeChunk,
  ReplySuggestion,
  CopilotSuggestionsResponse,
  ConversationSummary,
  RephraseResult,
  IntentClassification,
  RAGQueryResult,
  AILogEntry,
  TeamMember,
  UserRole,
  UserStatus,
  ApiKey,
  CreatedApiKeyResult,
  WorkspaceUsageSummary,
  AuditLogsResponse,
  ContactDataExportBundle,
  AnalyticsOverview,
  SlaPerformanceMetrics,
  TrafficHeatmapCell,
  FunnelStage,
  WebhookSubscription,
  WebhookDeliveryLog,
  SupportTicketSummary,
  SupportTicketDetail,
  SupportTicketMessage,
  CheckoutSessionResponse,
  SubscriptionPaymentResult,
  InvoiceRecord,
  WebchatWidget,
  WebchatBusinessHours,
  PublicWidgetConfig,
  VisitorSessionInitResponse,
  CarouselSendCard,
  TemplateButtonValue,
  BillingProfile,
  CheckoutStatusResponse,
  SubscriptionSummary,
  UpgradeQuote,
  CreditNoteRecord,
} from '../types';

// ==================== AUTH API ====================
export const authApi = {
  signup: (data: { tenantName: string; email: string; password: string; country?: string }) =>
    apiClient.post<AuthResponse>('/auth/signup', data),

  login: (data: { email: string; password: string; rememberMe: boolean }) =>
    apiClient.post<AuthResponse>('/auth/login', data),

  getMe: () => apiClient.get<UserProfile>('/auth/me'),

  updateProfile: (data: UpdateProfileData) =>
    apiClient.patch<UserProfile>('/auth/profile', data),

  forgotPassword: (email: string) =>
    apiClient.post<{ message: string }>('/auth/forgot-password', { email }),

  validateResetToken: (token: string) =>
    apiClient.post<{ valid: boolean }>('/auth/reset-password/validate', { token }),

  resetPassword: (token: string, password: string) =>
    apiClient.post<{ message: string }>('/auth/reset-password', { token, password }),
};

// ==================== CHANNELS API ====================
type TemplateReference = Pick<WhatsAppTemplate, 'name' | 'language'>;

const setupPath = (channelId: string, { name, language }: TemplateReference) =>
  `/channels/${channelId}/templates/${encodeURIComponent(name)}/${encodeURIComponent(language || 'en')}/setup`;

export const channelsApi = {
  list: () => apiClient.get<Channel[]>('/channels'),

  getSettings: (id: string) => apiClient.get<ChannelSettings>(`/channels/${id}/settings`),

  sync: (id: string) => apiClient.post<ChannelSettings>(`/channels/${id}/sync`),

  delete: (id: string) => apiClient.delete<{ success: boolean }>(`/channels/${id}`),

  create: (data: { type: ChannelType; displayName: string; credentials?: Record<string, any> }) =>
    apiClient.post<Channel>('/channels', data),

  update: (id: string, data: { displayName?: string; credentials?: Record<string, any>; status?: string }) =>
    apiClient.patch<Channel>(`/channels/${id}`, data),

  setDefaultFlow: (channelId: string, flowId: string | null) =>
    apiClient.post<void>(`/channels/${channelId}/default-flow`, { flowId }),

  getDeepLink: (channelId: string, text?: string) =>
    apiClient.get<DeepLinkResponse>(`/channels/${channelId}/deep-link`, text ? { text } : undefined),

  getTemplates: (channelId: string) =>
    apiClient.get<WhatsAppTemplate[]>(`/channels/${channelId}/templates`),

  deleteTemplate: (channelId: string, name: string) =>
    apiClient.delete<void>(`/channels/${channelId}/templates/${encodeURIComponent(name)}`),

  /** Saves where the template's values come from, for every later use. */
  saveTemplateSetup: (channelId: string, template: TemplateReference, setup: TemplateMessage) =>
    apiClient.put<WhatsAppTemplate>(setupPath(channelId, template), setup),

  /** The values of the last campaign that used the template. */
  suggestTemplateSetup: (channelId: string, template: TemplateReference) =>
    apiClient.get<{ suggestion: TemplateMessage | null }>(`${setupPath(channelId, template)}/suggestion`),

  /** Published flows that a changed setup reaches at once. */
  getTemplateSetupUsage: (channelId: string, template: TemplateReference) =>
    apiClient.get<{ flows: FlowReference[] }>(`${setupPath(channelId, template)}/usage`),

  /** Recent quality / status / template changes for one number (newest first). */
  getHealthEvents: (channelId: string, params?: { limit?: number; offset?: number }) =>
    apiClient.get<WhatsAppHealthEventsResponse>(`/channels/${channelId}/health/events`, params),
};

// ==================== TEMPLATE DRAFTS API ====================
export const templateDraftsApi = {
  list: (channelId: string) => apiClient.get<TemplateDraftSummary[]>('/template-drafts', { channelId }),

  get: (id: string) => apiClient.get<SavedTemplateDraft>(`/template-drafts/${id}`),

  create: (channelId: string, content: Partial<TemplateDraftContent> = {}) =>
    apiClient.post<SavedTemplateDraft>('/template-drafts', { channelId, ...content }),

  /** Refused with `DRAFT_CHANGED` when `version` is not the latest one. */
  save: (id: string, version: number, content: TemplateDraftContent) =>
    apiClient.patch<SavedTemplateDraft>(`/template-drafts/${id}`, { version, ...content }),

  delete: (id: string) => apiClient.delete<void>(`/template-drafts/${id}`),

  submit: (id: string, version: number) =>
    apiClient.post<{ draft: SavedTemplateDraft }>(`/template-drafts/${id}/submit`, { version }),
};

// ==================== CONTACT FIELDS API ====================
export const contactFieldsApi = {
  list: () => apiClient.get<ContactField[]>('/contact-fields'),

  create: (data: { key: string; label?: string; defaultValue?: string | null }) =>
    apiClient.post<ContactField>('/contact-fields', data),

  update: (id: string, data: { label?: string; defaultValue?: string | null }) =>
    apiClient.patch<ContactField>(`/contact-fields/${id}`, data),

  /** How many contacts of a channel have a value (at most 20 keys). */
  getCoverage: (channelId: string, keys: string[]) =>
    apiClient.get<ContactFieldCoverage>('/contact-fields/coverage', { channelId, keys: keys.join(',') }),

  /** Published flows that a changed default reaches at once. */
  getUsage: (key: string) => apiClient.get<{ flows: FlowReference[] }>('/contact-fields/usage', { key }),
};

// ==================== WHATSAPP ONBOARDING API ====================
export const whatsappOnboardingApi = {
  getConfig: () => apiClient.get<WhatsAppOnboardingConfig>('/whatsapp-onboarding/config'),

  getCapacity: () => apiClient.get<OnboardingCapacity>('/whatsapp-onboarding/capacity'),

  completeCallback: (data: {
    code: string;
    wabaId?: string;
    phoneNumberId?: string;
    displayName?: string;
  }) =>
    apiClient.post<Channel & { registrationStatus?: 'registered' | 'already_active' | 'failed' | null }>(
      '/whatsapp-onboarding/callback',
      data
    ),
};

// ==================== CONTACTS API ====================
export const contactsApi = {
  setOptIn: (contactId: string, status: 'opted_in' | 'opted_out') =>
    apiClient.post<{ id: string; optInStatus: string }>(`/contacts/${contactId}/opt-in`, { status }),

  list: (limit = 100, offset = 0, options: { channelId?: string; tag?: string; search?: string } = {}) =>
    apiClient.get<Contact[]>('/contacts', { limit, offset, ...options }),

  /**
   * All contacts (or the filtered list) as a CSV with the columns the importer reads, so it can be imported back
   * unchanged. Workspace owner/admin only; the server limits how often and how many.
   */
  exportCsv: (options: { channelId?: string; tag?: string; search?: string } = {}) =>
    apiClient.get<Blob>('/contacts/export', options, { responseType: 'blob' }),

  getTags: () => apiClient.get<string[]>('/contacts/tags'),

  getAttributeKeys: () => apiClient.get<string[]>('/contacts/attribute-keys'),

  getCount: (options: { channelId?: string; tags?: string; search?: string } = {}) =>
    apiClient.get<{ count: number }>('/contacts/count', options),

  create: (data: {
    name?: string;
    externalId: string;
    channel?: string;
    channelId?: string;
    email?: string;
    tags?: string[];
    attributes?: Record<string, any>;
    countryCode?: string;
    defaultCountryCode?: string;
    /** The business confirms this person agreed to be messaged. */
    optIn?: boolean;
  }) => apiClient.post<Contact>('/contacts', data),

  update: (id: string, data: { name?: string; email?: string; tags?: string[]; attributes?: Record<string, any> }) =>
    apiClient.patch<Contact>(`/contacts/${id}`, data),

  delete: (id: string) => apiClient.delete<{ success: boolean }>(`/contacts/${id}`),

  bulkDelete: (data: {
    contactIds?: string[];
    filter?: {
      channelId?: string;
      tag?: string;
      tags?: string[];
      search?: string;
      allowAll?: boolean;
    };
  }) => apiClient.post<{ deletedCount: number }>('/contacts/bulk-delete', data),

  previewImport: (formData: FormData) =>
    apiClient.post<SpreadsheetPreview>('/contacts/preview', formData),

  importFile: (formData: FormData) =>
    apiClient.post<ImportContactsResult>('/contacts/import', formData),

  bulkCreate: (data: {
    channelId?: string;
    contacts: any[];
    tags?: string[];
    countryCode?: string;
    defaultCountryCode?: string;
  }) => apiClient.post<ImportContactsResult>('/contacts/bulk', data),
};

// ==================== CONVERSATIONS API ====================
export const conversationsApi = {
  list: (params?: ConversationListParams) =>
    apiClient.get<Conversation[]>('/conversations', params && { ...params }),

  get: (conversationId: string) =>
    apiClient.get<Conversation>(`/conversations/${conversationId}`),

  /** The newest messages, oldest first; with `before` (a message id) the ones just before that message. */
  getMessages: (conversationId: string, page: { limit: number; before?: string }) =>
    apiClient.get<Message[]>(`/conversations/${conversationId}/messages`, page),

  sendMessage: (conversationId: string, text: string) =>
    apiClient.post<Message>(`/conversations/${conversationId}/messages`, { text }),

  sendMedia: (conversationId: string, formData: FormData) =>
    apiClient.post<Message>(`/conversations/${conversationId}/media`, formData),

  /** The template's saved values filled in for this contact; null when the template has none. */
  getTemplateValues: (conversationId: string, template: TemplateReference) =>
    apiClient.get<{ values: TemplateMessage | null }>(`/conversations/${conversationId}/template-values`, {
      name: template.name,
      language: template.language || 'en',
    }),

  sendTemplate: (
    conversationId: string,
    data: {
      templateName: string;
      templateLanguage?: string;
      templateParams?: Record<string, string>;
      headerType?: 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'VIDEO';
      headerValue?: string;
      mediaStorageKey?: string;
      filename?: string;
      buttonParams?: TemplateButtonValue[];
      /** Per-card media, variables and button values for a carousel template. */
      carouselCards?: CarouselSendCard[];
    }
  ) => apiClient.post<Message>(`/conversations/${conversationId}/template`, data),

  /** Pass null to unassign. */
  assignAgent: (conversationId: string, agentUserId: string | null) =>
    apiClient.post<void>(`/conversations/${conversationId}/assign`, { agentUserId }),

  /** Pass null to clear the team. */
  assignTeam: (conversationId: string, teamId: string | null) =>
    apiClient.post<void>(`/conversations/${conversationId}/team`, { teamId }),

  /** Take an unassigned case for yourself; fails with 409 if another agent holds it. */
  claim: (conversationId: string) =>
    apiClient.post<void>(`/conversations/${conversationId}/claim`),

  updateStatus: (conversationId: string, status: ConversationStatus) =>
    apiClient.patch<void>(`/conversations/${conversationId}/status`, { status }),

  resumeBot: (conversationId: string) =>
    apiClient.post<{ success: boolean; message: string }>(`/conversations/${conversationId}/resume-bot`),

  /** Counts for the sidebar badge. */
  getSummary: () => apiClient.get<ConversationCounts>('/conversations/summary'),

  /** An agent has the conversation open: webchat visitors see their messages as read (blue ticks). */
  markRead: (conversationId: string) =>
    apiClient.post<{ updated: number } | undefined>(`/conversations/${conversationId}/read`, {}),

  /** The agent started/stopped typing; webchat visitors see an "agent is typing" bubble. */
  sendTyping: (conversationId: string, isTyping: boolean) =>
    apiClient.post<{ success: boolean }>(`/conversations/${conversationId}/typing`, { isTyping }),
};

// ==================== FLOWS API ====================
export const flowsApi = {
  list: () => apiClient.get<Flow[]>('/flows'),

  get: (id: string) => apiClient.get<Flow>(`/flows/${id}`),

  create: (data: { name: string; definition: FlowDefinition }) =>
    apiClient.post<Flow>('/flows', data),

  /** Saves the DRAFT. `expectedUpdatedAt` makes a stale save fail with 409 FLOW_CONFLICT instead of overwriting. */
  saveDraft: (id: string, definition: FlowDefinition, expectedUpdatedAt?: string) =>
    apiClient.put<Flow>(`/flows/${id}`, { definition, expectedUpdatedAt }),

  delete: (id: string) => apiClient.delete<{ success: boolean }>(`/flows/${id}`),

  publish: (id: string, note?: string) =>
    apiClient.post<Flow>(`/flows/${id}/publish`, note ? { note } : {}),

  discardDraft: (id: string) => apiClient.delete<Flow>(`/flows/${id}/draft`),

  versions: (id: string, params?: { limit?: number; offset?: number }) =>
    apiClient.get<FlowVersionsPage>(`/flows/${id}/versions`, params),

  getVersion: (id: string, version: number) =>
    apiClient.get<FlowVersion>(`/flows/${id}/versions/${version}`),

  /** Loads an old version into the draft; nothing goes live until it is published. */
  restoreVersion: (id: string, version: number) =>
    apiClient.post<Flow>(`/flows/${id}/versions/${version}/restore`),
};

// ==================== DEALS API ====================
export const dealsApi = {
  list: (filter?: { stage?: string; contactId?: string }) => apiClient.get<Deal[]>('/deals', filter),

  getPipelineSummary: () => apiClient.get<PipelineSummary[]>('/deals/pipeline-summary'),

  create: (data: { contactId: string; title: string; stage?: string; value?: number }) =>
    apiClient.post<Deal>(`/deals`, data),

  update: (id: string, data: { title?: string; stage?: string; value?: number }) =>
    apiClient.patch<Deal>(`/deals/${id}`, data),

  updateStage: (id: string, stage: string) =>
    apiClient.patch<Deal>(`/deals/${id}/stage`, { stage }),

  delete: (id: string) => apiClient.delete<void>(`/deals/${id}`),
};

// ==================== CAMPAIGNS API ====================
export const campaignsApi = {
  list: () => apiClient.get<Campaign[]>('/campaigns'),

  get: (id: string) => apiClient.get<Campaign>(`/campaigns/${id}`),

  getAnalytics: (id: string) => apiClient.get<CampaignAnalytics>(`/campaigns/${id}/analytics`),

  getConsent: (id: string) =>
    apiClient.get<{ optedIn: number; unknown: number; optedOut: number }>(`/campaigns/${id}/consent`),

  getRecipients: (
    id: string,
    params?: { status?: string; search?: string; limit?: number; offset?: number }
  ) => apiClient.get<{ recipients: CampaignRecipient[]; total: number }>(`/campaigns/${id}/recipients`, params),

  create: (data: {
    channelId: string;
    name: string;
    type: 'broadcast' | 'drip' | 'flow';
    audience: CampaignAudience;
    definition: Record<string, unknown>;
  }) => apiClient.post<Campaign>('/campaigns', data),

  /** How many contacts an audience has right now, by consent. Owner/admin only. */
  countAudience: (data: { channelId: string; audience: CampaignAudience }) =>
    apiClient.post<AudienceSummary>('/campaigns/audience', data),

  /** Launches a draft. The messages go out in the background. */
  send: (id: string) => apiClient.post<CampaignSendResult>(`/campaigns/${id}/send`),

  // Owner/admin only
  pause: (id: string) => apiClient.post<{ status: 'paused' }>(`/campaigns/${id}/pause`),
  resume: (id: string) => apiClient.post<{ status: 'sending' }>(`/campaigns/${id}/resume`),
  cancel: (id: string) => apiClient.post<{ status: 'cancelled'; notSent: number }>(`/campaigns/${id}/cancel`),
  retryFailed: (id: string) =>
    apiClient.post<{ status: 'sending'; retried: number; skipped: number }>(`/campaigns/${id}/retry-failed`),

  delete: (id: string) => apiClient.delete<void>(`/campaigns/${id}`),

  /** Excel file: one row per recipient with their flow question answers. Owner/admin only. */
  exportResponses: (id: string) =>
    apiClient.get<Blob>(`/campaigns/${id}/export`, undefined, { responseType: 'blob' }),
};

// ==================== SEARCH API ====================
export const searchApi = {
  search: (query: string) => apiClient.get<SearchResults>('/search', { q: query }),
};

// ==================== MEDIA API ====================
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

export const mediaApi = {
  upload: (file: File | FormData) => {
    const formData = file instanceof FormData ? file : (() => {
      const fd = new FormData();
      fd.append('file', file);
      return fd;
    })();
    return apiClient.post<UploadMediaResult>('/media/upload', formData);
  },
  getDownloadUrl: (key: string) => apiClient.get<{ downloadUrl: string; fileUrl?: string }>(`/media/download-url`, { key }),
};

// ==================== COMMERCE & PRODUCTS API ====================
export const productsApi = {
  list: (params?: { category?: string; isAvailable?: boolean; search?: string; limit?: number; offset?: number }) =>
    apiClient.get<{ products: Product[]; total: number }>('/products', params),

  getCategories: () =>
    apiClient.get<{ categories: string[] }>('/products/categories'),

  get: (id: string) =>
    apiClient.get<{ product: Product }>(`/products/${id}`),

  create: (data: Partial<Product>) =>
    apiClient.post<{ product: Product }>('/products', data),

  update: (id: string, data: Partial<Product>) =>
    apiClient.patch<{ product: Product }>(`/products/${id}`, data),

  delete: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/products/${id}`),
};

// ==================== ORDERS API ====================
export const ordersApi = {
  list: (params?: {
    status?: string;
    paymentStatus?: string;
    contactId?: string;
    conversationId?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }) => apiClient.get<{ orders: Order[]; total: number }>('/orders', params),

  getStats: () =>
    apiClient.get<OrderStats>('/orders/stats'),

  get: (id: string) =>
    apiClient.get<{ order: Order }>(`/orders/${id}`),

  create: (data: {
    contactId: string;
    conversationId?: string;
    items: Array<{ productId?: string; sku?: string; name: string; quantity: number; unitPrice: number }>;
    currency?: string;
    shippingAddress?: Record<string, any>;
    paymentMethod?: string;
    metadata?: Record<string, any>;
  }) => apiClient.post<{ order: Order }>('/orders', data),

  updateStatus: (id: string, data: { status: string; paymentStatus?: string }) =>
    apiClient.patch<{ order: Order }>(`/orders/${id}/status`, data),

  setPaymentLink: (id: string, data: { paymentLink: string; paymentMethod?: string }) =>
    apiClient.post<{ order: Order }>(`/orders/${id}/payment-link`, data),
};

// ==================== PAYMENTS API ====================
export const paymentsApi = {
  listTransactions: (orderId?: string) =>
    apiClient.get<{ transactions: PaymentTransaction[] }>('/payments/transactions', orderId ? { orderId } : undefined),

  createRazorpayLink: (data: { orderId: string; callbackUrl?: string; keyId?: string; keySecret?: string }) =>
    apiClient.post<{ paymentLink: string; paymentId?: string }>('/payments/razorpay/link', data),

  createStripeLink: (data: { orderId: string; successUrl?: string; cancelUrl?: string; secretKey?: string }) =>
    apiClient.post<{ paymentLink: string; sessionId?: string }>('/payments/stripe/link', data),

  recordManualPayment: (data: { orderId: string; amount: number; currency?: string; reference?: string }) =>
    apiClient.post<{ transaction: PaymentTransaction }>('/payments/manual', data),
};

// ==================== KNOWLEDGE BASE API ====================
export const knowledgeBasesApi = {
  list: () =>
    apiClient.get<{ items: KnowledgeBase[] }>('/knowledge-bases'),

  get: (id: string) =>
    apiClient.get<KnowledgeBase>(`/knowledge-bases/${id}`),

  create: (data: {
    name: string;
    description?: string;
    system_prompt?: string;
    provider?: string;
    model?: string;
    temperature?: number;
    is_active?: boolean;
    metadata?: Record<string, any>;
  }) => apiClient.post<KnowledgeBase>('/knowledge-bases', data),

  update: (
    id: string,
    data: {
      name?: string;
      description?: string;
      system_prompt?: string;
      provider?: string;
      model?: string;
      temperature?: number;
      is_active?: boolean;
      metadata?: Record<string, any>;
    }
  ) => apiClient.patch<KnowledgeBase>(`/knowledge-bases/${id}`, data),

  delete: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/knowledge-bases/${id}`),

  listDocuments: (knowledgeBaseId: string) =>
    apiClient.get<{ items: KnowledgeDocument[] }>(`/knowledge-bases/${knowledgeBaseId}/documents`),

  addDocument: (
    knowledgeBaseId: string,
    data: {
      title: string;
      raw_content: string;
      source_type?: 'text' | 'pdf' | 'markdown' | 'url';
      source_url?: string;
      metadata?: Record<string, any>;
    }
  ) => apiClient.post<KnowledgeDocument>(`/knowledge-bases/${knowledgeBaseId}/documents`, data),

  /** Upload a .md/.markdown/.txt/.pdf file; the server extracts the text and indexes it. */
  uploadDocument: (knowledgeBaseId: string, formData: FormData) =>
    apiClient.post<KnowledgeDocument>(`/knowledge-bases/${knowledgeBaseId}/documents/upload`, formData),

  deleteDocument: (knowledgeBaseId: string, documentId: string) =>
    apiClient.delete<{ success: boolean }>(`/knowledge-bases/${knowledgeBaseId}/documents/${documentId}`),

  searchChunks: (
    knowledgeBaseId: string,
    data: { query: string; limit?: number }
  ) => apiClient.post<{ results: KnowledgeChunk[] }>(`/knowledge-bases/${knowledgeBaseId}/search`, data),
};

// ==================== AI COPILOT & AGENT API ====================
export const aiCopilotApi = {
  suggestReplies: (data: { conversationId: string; customContext?: string }) =>
    apiClient.post<CopilotSuggestionsResponse>('/ai/copilot/suggest', data),

  summarizeConversation: (data: { conversationId: string }) =>
    apiClient.post<ConversationSummary>('/ai/copilot/summarize', data),

  rephraseMessage: (data: {
    text: string;
    tone?: 'professional' | 'friendly' | 'concise' | 'bullet_points' | 'sales_pitch';
    targetLanguage?: string;
  }) => apiClient.post<RephraseResult>('/ai/copilot/rephrase', data),

  classifyIntent: (data: { text: string }) =>
    apiClient.post<IntentClassification>('/ai/classify', data),

  queryRAG: (data: {
    knowledgeBaseId: string;
    query: string;
    conversationId?: string;
    topK?: number;
    threshold?: number;
    customSystemPrompt?: string;
  }) => apiClient.post<RAGQueryResult>('/ai/rag/query', data),

  getLogs: (params?: { limit?: number; feature?: string }) =>
    apiClient.get<{ logs: AILogEntry[] }>('/ai/logs', params),
};

// ==================== TEAM & RBAC API ====================
export const teamApi = {
  list: () =>
    apiClient.get<TeamMember[]>('/team'),

  invite: (data: { email: string; name?: string; role?: UserRole; password?: string }) =>
    apiClient.post<TeamMember>('/team/invite', data),

  updateRole: (id: string, role: UserRole) =>
    apiClient.patch<TeamMember>(`/team/${id}/role`, { role }),

  updateStatus: (id: string, status: UserStatus) =>
    apiClient.patch<TeamMember>(`/team/${id}/status`, { status }),

  remove: (id: string) =>
    apiClient.delete<{ message: string; id: string }>(`/team/${id}`),
};

// ==================== SUPPORT TEAMS API ====================
export const teamsApi = {
  list: () => apiClient.get<Team[]>('/teams'),

  create: (data: { name: string; description?: string }) =>
    apiClient.post<Team>('/teams', data),

  update: (id: string, data: { name: string; description?: string }) =>
    apiClient.patch<Team>(`/teams/${id}`, data),

  remove: (id: string) => apiClient.delete<void>(`/teams/${id}`),

  setMembers: (id: string, userIds: string[]) =>
    apiClient.put<Team>(`/teams/${id}/members`, { userIds }),

  getSettings: () => apiClient.get<TeamSettings>('/teams/settings'),

  updateSettings: (data: { autoAssignEnabled: boolean }) =>
    apiClient.patch<TeamSettings>('/teams/settings', data),
};

// ==================== DEVELOPER API KEYS API ====================
export const apiKeysApi = {
  list: () =>
    apiClient.get<ApiKey[]>('/api-keys'),

  create: (data: { name: string; scopes?: string[]; expiresInDays?: number }) =>
    apiClient.post<CreatedApiKeyResult>('/api-keys', data),

  revoke: (id: string) =>
    apiClient.delete<{ message: string; id: string }>(`/api-keys/${id}`),
};

// ==================== BILLING & USAGE API ====================
export const billingApi = {
  getUsage: () =>
    apiClient.get<WorkspaceUsageSummary>('/billing/usage'),

  getInvoices: () =>
    apiClient.get<{ invoices: InvoiceRecord[] }>('/billing/invoices'),

  /** What an upgrade to `planId` would cost right now, with the credit for the unused time of the current plan. */
  getUpgradeQuote: (planId: string, billingCycle: 'monthly' | 'yearly') =>
    apiClient.get<UpgradeQuote>('/billing/upgrade-quote', { planId, billingCycle }),

  getCreditNotes: () => apiClient.get<{ creditNotes: CreditNoteRecord[] }>('/billing/credit-notes'),

  downloadCreditNotePdf: (creditNoteId: string) =>
    apiClient.get<Blob>(`/billing/credit-notes/${creditNoteId}/pdf`, undefined, { responseType: 'blob' }),

  /** The invoice as a PDF file. */
  downloadInvoicePdf: (invoiceId: string) =>
    apiClient.get<Blob>(`/billing/invoices/${invoiceId}/pdf`, undefined, { responseType: 'blob' }),

  getProfile: () => apiClient.get<BillingProfile>('/billing/profile'),

  updateProfile: (data: {
    country?: string;
    taxId?: string;
    name?: string;
    address?: Record<string, string> | null;
    stateCode?: string | null;
  }) => apiClient.put<BillingProfile>('/billing/profile', data),

  /** The server picks the price, tax and payment provider; the body only says which plan and cycle. */
  createCheckoutSession: (data: { planId: string; billingCycle?: 'monthly' | 'yearly'; autoRenew?: boolean }) =>
    apiClient.post<CheckoutSessionResponse>('/billing/checkout', data),

  /** The auto-renewing subscription, or null when the workspace has none. */
  getSubscription: () => apiClient.get<{ subscription: SubscriptionSummary | null }>('/billing/subscription'),

  /** Stops renewals; the plan stays active until the period already paid for ends. */
  cancelSubscription: () => apiClient.post<{ subscription: SubscriptionSummary }>('/billing/subscription/cancel', {}),

  /** URL of Stripe's hosted page for changing the card. */
  openBillingPortal: () => apiClient.post<{ url: string }>('/billing/subscription/portal', {}),

  /** Development only (BILLING_SANDBOX=true): simulate the next renewal / a failed renewal. */
  sandboxRenew: () => apiClient.post<{ subscription: SubscriptionSummary }>('/billing/subscription/sandbox/renew', {}),
  sandboxFailRenewal: () =>
    apiClient.post<{ subscription: SubscriptionSummary }>('/billing/subscription/sandbox/fail', {}),

  /** Asks the server (which asks the payment provider) whether a checkout was paid; activates the plan if so. */
  getCheckoutStatus: (sessionId: string) =>
    apiClient.get<CheckoutStatusResponse>(`/billing/checkout/${encodeURIComponent(sessionId)}/status`),

  updatePlan: (planId: string) =>
    apiClient.post<{ message: string; plan: any }>('/billing/plan', { planId }),
};

// ==================== AUDIT LOGS API ====================
export const auditLogsApi = {
  list: (params?: { action?: string; resourceType?: string; limit?: number; offset?: number }) =>
    apiClient.get<AuditLogsResponse>('/audit-logs', params),
};

// ==================== COMPLIANCE & GDPR API ====================
export const complianceApi = {
  exportContact: (contactId: string) =>
    apiClient.post<ContactDataExportBundle>('/compliance/export', { contactId }),

  purgeContact: (contactId: string) =>
    apiClient.post<{ message: string; deletedItemsCount: { conversations: number; messages: number; files: number } }>(
      '/compliance/purge',
      { contactId }
    ),
};

// ==================== ADVANCED ANALYTICS API ====================
export const analyticsApi = {
  getOverview: () =>
    apiClient.get<AnalyticsOverview>('/analytics/overview'),

  getSlaPerformance: (thresholdSeconds?: number) =>
    apiClient.get<SlaPerformanceMetrics>('/analytics/sla-performance', { threshold: thresholdSeconds }),

  /** `timezone` is an IANA name; the hours are counted in it. */
  getTrafficHeatmap: (timezone?: string) =>
    apiClient.get<TrafficHeatmapCell[]>('/analytics/traffic-heatmap', { timezone }),

  getConversionFunnel: () =>
    apiClient.get<FunnelStage[]>('/analytics/conversion-funnel'),
};

// ==================== OUTBOUND WEBHOOKS API ====================
export const webhooksApi = {
  listSubscriptions: () =>
    apiClient.get<WebhookSubscription[]>('/webhooks/subscriptions'),

  getSubscription: (id: string) =>
    apiClient.get<WebhookSubscription>(`/webhooks/subscriptions/${id}`),

  createSubscription: (data: { name: string; url: string; secret?: string; events?: string[] }) =>
    apiClient.post<WebhookSubscription>('/webhooks/subscriptions', data),

  updateSubscription: (
    id: string,
    data: { name?: string; url?: string; secret?: string; events?: string[]; is_active?: boolean }
  ) => apiClient.patch<WebhookSubscription>(`/webhooks/subscriptions/${id}`, data),

  deleteSubscription: (id: string) =>
    apiClient.delete<{ message: string; id: string }>(`/webhooks/subscriptions/${id}`),

  testSubscription: (id: string) =>
    apiClient.post<{ success: boolean; statusCode?: number; error?: string }>(`/webhooks/subscriptions/${id}/test`),

  listDeliveryLogs: (id: string, limit?: number) =>
    apiClient.get<WebhookDeliveryLog[]>(`/webhooks/subscriptions/${id}/deliveries`, { limit }),
};

// ==================== SUPPORT & HELPDESK TICKETING API ====================
export const supportApi = {
  listTickets: (params?: { status?: string; search?: string }) =>
    apiClient.get<SupportTicketSummary[]>('/support/tickets', params),

  createTicket: (data: {
    subject: string;
    category?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    message: string;
    attachments?: any[];
  }) => apiClient.post<SupportTicketDetail>('/support/tickets', data),

  getTicket: (id: string) =>
    apiClient.get<SupportTicketDetail>(`/support/tickets/${id}`),

  postMessage: (id: string, data: { message: string; attachments?: any[] }) =>
    apiClient.post<SupportTicketMessage>(`/support/tickets/${id}/messages`, data),
};

// ==================== LIVE WEBCHAT WIDGET API (TENANT MANAGEMENT) ====================
export const webchatApi = {
  listWidgets: () =>
    apiClient.get<{ widgets: WebchatWidget[] }>('/channels/webchat/widgets'),

  getWidget: (id: string) =>
    apiClient.get<{ widget: WebchatWidget }>(`/channels/webchat/widgets/${id}`),

  createWidget: (data: {
    displayName?: string;
    defaultFlowId?: string | null;
    title?: string;
    subtitle?: string;
    primaryColor?: string;
    greetingMessage?: string;
    placeholderText?: string;
    launcherText?: string;
    launcherIcon?: string;
    position?: 'bottom-right' | 'bottom-left';
    requireEmail?: boolean;
    requireName?: boolean;
    allowedOrigins?: string[];
    isActive?: boolean;
    showAgentAvatar?: boolean;
    offlineMessage?: string;
    businessHours?: WebchatBusinessHours;
  }) => apiClient.post<{ widget: WebchatWidget }>('/channels/webchat/widgets', data),

  updateWidget: (
    id: string,
    data: {
      displayName?: string;
      defaultFlowId?: string | null;
      title?: string;
      subtitle?: string;
      primaryColor?: string;
      greetingMessage?: string;
      placeholderText?: string;
      launcherText?: string;
      launcherIcon?: string;
      position?: 'bottom-right' | 'bottom-left';
      requireEmail?: boolean;
      requireName?: boolean;
      allowedOrigins?: string[];
      isActive?: boolean;
      showAgentAvatar?: boolean;
      offlineMessage?: string;
      businessHours?: WebchatBusinessHours;
    }
  ) => apiClient.put<{ widget: WebchatWidget }>(`/channels/webchat/widgets/${id}`, data),

  deleteWidget: (id: string) =>
    apiClient.delete<{ success: boolean; message: string }>(`/channels/webchat/widgets/${id}`),
};

// ==================== PUBLIC WEBCHAT VISITOR API ====================
export const webchatVisitorApi = {
  getConfig: (widgetKey: string, parentOrigin?: string) =>
    apiClient.get<PublicWidgetConfig>(
      `/webchat/config/${widgetKey}`,
      parentOrigin ? { parentOrigin } : undefined,
      {
        skipAuthRedirect: true,
        ...(parentOrigin ? { headers: { 'x-parent-origin': parentOrigin } } : {}),
      }
    ),

  initSession: (data: {
    widgetKey: string;
    visitorSessionId?: string;
    contactName?: string;
    contactEmail?: string;
    metadata?: Record<string, any>;
    parentOrigin?: string;
  }) =>
    apiClient.post<VisitorSessionInitResponse>('/webchat/init', data, {
      skipAuthRedirect: true,
      ...(data.parentOrigin ? { headers: { 'x-parent-origin': data.parentOrigin } } : {}),
    }),

  /** A single-use ticket that opens one live connection (/ws?ticket=...) within a minute. */
  createSocketTicket: (token: string) =>
    apiClient.post<{ ticket: string }>('/webchat/socket-ticket', undefined, {
      headers: { Authorization: `Bearer ${token}` },
      skipAuthRedirect: true,
    }),

  getMessages: (token: string) =>
    apiClient.get<{ messages: Message[]; handoff?: VisitorHandoffState; agentTyping?: boolean }>('/webchat/messages', undefined, {
      headers: { Authorization: `Bearer ${token}` },
      skipAuthRedirect: true,
    }),

  sendMessage: (
    token: string,
    data: {
      text?: string;
      /** Storage key returned by uploadMedia; the server builds the media URL from it. */
      mediaStorageKey?: string;
      type?: string;
      filename?: string;
    }
  ) =>
    apiClient.post<{ message: Message }>('/webchat/messages', data, {
      headers: { Authorization: `Bearer ${token}` },
      skipAuthRedirect: true,
    }),

  /** Tells the server the agent's messages arrived ("delivered") or are on screen ("read"): the agent's ticks. */
  sendReceipt: (token: string, status: 'delivered' | 'read') =>
    apiClient.post<{ updated: number }>(
      '/webchat/receipts',
      { status },
      {
        headers: { Authorization: `Bearer ${token}` },
        skipAuthRedirect: true,
      }
    ),

  sendTyping: (token: string, isTyping: boolean) =>
    apiClient.post<{ success: boolean }>(
      '/webchat/typing',
      { isTyping },
      {
        headers: { Authorization: `Bearer ${token}` },
        skipAuthRedirect: true,
      }
    ),

  uploadMedia: (token: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<{
      key: string;
      url: string;
      type: 'image' | 'video' | 'audio' | 'document';
      filename: string;
      contentType: string;
      size: number;
    }>('/webchat/upload', formData, {
      headers: { Authorization: `Bearer ${token}` },
      skipAuthRedirect: true,
    });
  },
};
