import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Search,
  CheckCircle2,
  Copy,
  Check,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Radio,
  Workflow,
  Brain,
  MessageSquare,
  Megaphone,
  KanbanSquare,
  Package,
  ShoppingBag,
  CreditCard,
  Shield,
  Key,
  Webhook,
  LifeBuoy,
  HelpCircle,
  ArrowRight,
  ExternalLink,
  Layers,
  Zap,
  Bot,
  Users,
  Send,
  Sliders,
  Database,
  Lock,
  Code,
  AlertTriangle,
  FileText,
  Clock,
  CheckCheck,
  BarChart3,
  Smartphone,
  Server,
  Globe,
  RefreshCw,
  Terminal,
  FileCode,
  Download,
  Printer,
  Compass,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { cn } from '../lib/utils';

// Documentation Chapter Definition
interface DocSection {
  id: string;
  title: string;
  category: string;
  icon: any;
  summary: string;
  badge?: string;
  keywords: string[];
}

export const DocumentationPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeSectionId, setActiveSectionId] = useState<string>('getting-started');
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // Interactive Checklist State
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({
    'step-1': true,
    'step-2': false,
    'step-3': false,
    'step-4': false,
    'step-5': false,
  });

  // Interactive FAQ Accordion State
  const [expandedFaqs, setExpandedFaqs] = useState<Record<string, boolean>>({
    'faq-1': true,
    'faq-2': false,
    'faq-3': false,
    'faq-4': false,
    'faq-5': false,
    'faq-6': false,
    'faq-7': false,
    'faq-8': false,
    'faq-9': false,
    'faq-10': false,
    'faq-11': false,
    'faq-12': false,
    'faq-13': false,
  });

  // Code Tab Language State
  const [codeLanguage, setCodeLanguage] = useState<'curl' | 'javascript' | 'python' | 'php'>('curl');

  // Interactive Webchat Platform & Simulator State
  const [webchatEmbedPlatform, setWebchatEmbedPlatform] = useState<'html' | 'wordpress' | 'shopify' | 'nextjs' | 'webflow'>('html');
  const [simWidgetKey, setSimWidgetKey] = useState('demo_wb_live_9a8f7c6e5d');

  // Interactive WhatsApp Template Simulator State
  const [simCustomerName, setSimCustomerName] = useState('Alex Morgan');
  const [simOrderNumber, setSimOrderNumber] = useState('ORD-9824');
  const [simTrackingUrl, setSimTrackingUrl] = useState('https://track.omniplatform.io/9824');

  const categories = [
    { id: 'all', name: 'All Guides', icon: Compass },
    { id: 'start', name: 'Quickstart & Architecture', icon: Zap },
    { id: 'channels', name: 'Channels & WhatsApp', icon: Radio },
    { id: 'inbox', name: 'Team Inbox & Routing', icon: MessageSquare },
    { id: 'ai', name: 'AI Copilot & RAG', icon: Brain },
    { id: 'flows', name: 'Visual Flow Builder', icon: Workflow },
    { id: 'campaigns', name: 'Campaigns & Broadcasts', icon: Megaphone },
    { id: 'crm', name: 'CRM, Deals & Catalog', icon: KanbanSquare },
    { id: 'billing', name: 'Billing & Quotas', icon: CreditCard },
    { id: 'privacy', name: 'Privacy & Security', icon: Shield },
    { id: 'api', name: 'APIs & Webhooks', icon: Code },
    { id: 'faq', name: 'FAQ & Troubleshooting', icon: HelpCircle },
  ];

  const sections: DocSection[] = [
    {
      id: 'getting-started',
      title: '1. Getting Started & Architecture',
      category: 'start',
      icon: Zap,
      summary: 'Platform overview, end-to-end data flow, workspace roles, and the 5-minute launch checklist.',
      badge: 'Essential',
      keywords: ['onboarding', 'checklist', 'roles', 'rbac', 'architecture', 'overview', 'admin', 'agent'],
    },
    {
      id: 'channels-setup',
      title: '2. Channels & Messaging Gateways',
      category: 'channels',
      icon: Radio,
      summary: '1-Click Meta WhatsApp Embedded Signup, Manual WhatsApp Cloud API, connection checklist and error fixes, disconnecting, Telegram Bots, and Webchat.',
      badge: 'Meta Certified',
      keywords: ['whatsapp', 'embedded signup', 'facebook login for business', '1-click', 'meta', 'cloud api', 'telegram', 'webchat', 'waba', 'webhook', 'verify token', 'callback url', 'tier', 'prerequisites', 'connection error', 'webhook subscription', 'diagnosis', 'capacity', 'disconnect', 'reconnect'],
    },
    {
      id: 'team-inbox',
      title: '3. Omnichannel Team Inbox & Routing',
      category: 'inbox',
      icon: MessageSquare,
      summary: 'Real-time WebSocket conversations, status lifecycles, agent assignment, canned responses, and zero-leak staff notes.',
      badge: 'Real-Time',
      keywords: ['inbox', 'conversations', 'assignment', 'routing', 'canned responses', 'private notes', 'internal notes', 'tickets'],
    },
    {
      id: 'ai-copilot',
      title: '4. AI Copilot, RAG & Knowledge Bases',
      category: 'ai',
      icon: Brain,
      summary: 'Hybrid LLM intelligence (Claude Haiku 5.5, GPT-6 Luna), vector embeddings, document chunking, and AI Auto-Pilot.',
      badge: 'AI Powered',
      keywords: ['ai', 'copilot', 'rag', 'vector', 'knowledge base', 'claude', 'embeddings', 'pdf', 'chunking', 'auto-responder'],
    },
    {
      id: 'flow-builder',
      title: '5. Visual Flow Builder & Automation',
      category: 'flows',
      icon: Workflow,
      summary: 'Interactive ReactFlow canvas, trigger nodes, conditions, RAG queries, external REST API calls, and pre-built templates.',
      badge: 'No-Code',
      keywords: ['flow builder', 'automation', 'canvas', 'nodes', 'triggers', 'bot', 'drag and drop', 'templates', 'webhooks'],
    },
    {
      id: 'broadcast-campaigns',
      title: '6. Campaigns & WhatsApp Templates',
      category: 'campaigns',
      icon: Megaphone,
      summary: 'Contact consent and STOP/START handling, the 24-hour reply window, Meta template review and deletion, audience segmentation, broadcast scheduling, and analytics.',
      badge: 'Broadcast',
      keywords: ['campaigns', 'broadcast', 'hsm', 'templates', 'segmentation', 'tags', 'meta approval', 'analytics', 'opt-in', 'opt-out', 'opt in', 'opt out', 'consent', 'stop', 'start', 'unsubscribe', '24-hour window', 'customer care window', 'window closed', 'template status', 'approved', 'rejected', 'delete template'],
    },
    {
      id: 'crm-deals-orders',
      title: '7. Deals CRM, Catalog & Orders',
      category: 'crm',
      icon: KanbanSquare,
      summary: 'Kanban sales pipeline, 360° contact profiles, product SKU catalogs, inventory tracking, and payment links.',
      badge: 'E-Commerce',
      keywords: ['crm', 'deals', 'pipeline', 'contacts', 'products', 'orders', 'catalog', 'payments'],
    },
    {
      id: 'billing-plans',
      title: '8. Billing, Plans & Resource Quotas',
      category: 'billing',
      icon: CreditCard,
      summary: 'Plan tiers (Free Sandbox, Starter, Pro, Enterprise), Stripe & Razorpay checkouts, annual discounts, and invoice ledger.',
      badge: 'Multi-Gateway',
      keywords: ['billing', 'plans', 'stripe', 'razorpay', 'sandbox', 'invoices', 'quotas', 'upgrade', 'subscription'],
    },
    {
      id: 'privacy-security',
      title: '9. Data Privacy & Security',
      category: 'privacy',
      icon: Shield,
      summary: 'How customer data is kept apart per workspace, strict tenant isolation, Meta data-deletion and deauthorize callbacks, the public privacy, terms and data-deletion pages, and staff privacy boundaries.',
      badge: 'Privacy',
      keywords: ['privacy', 'zero-pii', 'gdpr', 'ccpa', 'security', 'data deletion', 'isolation', 'compliance', 'deauthorize', 'confirmation code', 'privacy policy', 'terms of service', 'meta callback', 'remove app'],
    },
    {
      id: 'api-webhooks',
      title: '10. Developer APIs & Webhooks',
      category: 'api',
      icon: Code,
      summary: 'REST API endpoints, Bearer token authentication, HMAC-SHA256 signature verification, and interactive code samples.',
      badge: 'REST & JSON',
      keywords: ['api', 'webhooks', 'developer', 'curl', 'nodejs', 'python', 'php', 'sdk', 'endpoints'],
    },
    {
      id: 'faq-troubleshooting',
      title: '11. FAQ & Troubleshooting Guide',
      category: 'faq',
      icon: HelpCircle,
      summary: 'Frequently asked questions, WhatsApp connection errors, messages that will not send or arrive, STOP requests, and support ticket submission.',
      badge: 'Solutions',
      keywords: ['faq', 'troubleshooting', 'errors', 'support', 'help', 'meta tokens', 'whatsapp error', 'tickets', 'webhook subscription', 'no incoming messages', 'stop', 'opt-out', '24-hour window'],
    },
  ];

  // Filtered sections based on category and search query
  const filteredSections = useMemo(() => {
    return sections.filter((s) => {
      const matchesCategory = selectedCategory === 'all' || s.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      const matchesSearch =
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.keywords.some((k) => k.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const handleCopyCode = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    showToast('Code snippet copied to clipboard', 'info');
    setTimeout(() => setCopiedCodeId(null), 2500);
  };

  const toggleChecklistStep = (key: string) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const toggleFaq = (key: string) => {
    setExpandedFaqs((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const completedStepsCount = Object.values(checkedSteps).filter(Boolean).length;
  const checklistPercentage = Math.round((completedStepsCount / 5) * 100);

  const isManualScrollingRef = useRef(false);
  const manualScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sidebarNavRef = useRef<HTMLElement | null>(null);

  // Scroll to section handler with smooth offset
  const scrollToSection = (id: string) => {
    setActiveSectionId(id);
    isManualScrollingRef.current = true;
    if (manualScrollTimerRef.current) {
      clearTimeout(manualScrollTimerRef.current);
    }

    const element = document.getElementById(id);
    if (element) {
      const navOffset = 90;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = Math.max(0, elementPosition - navOffset);

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }

    manualScrollTimerRef.current = setTimeout(() => {
      isManualScrollingRef.current = false;
    }, 800);
  };

  // Scroll Spy: dynamically highlight active chapter in the sidebar as user scrolls the document
  useEffect(() => {
    const handleScroll = () => {
      if (isManualScrollingRef.current) return;
      if (filteredSections.length === 0) return;

      // Check if user has reached bottom of the page
      const isAtBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60;
      if (isAtBottom) {
        const lastSection = filteredSections[filteredSections.length - 1];
        if (lastSection) {
          setActiveSectionId(lastSection.id);
        }
        return;
      }

      // Detection threshold from top of viewport (e.g. 140px below top navigation)
      const topThreshold = 140;
      let currentSectionId = filteredSections[0]?.id;

      for (const sec of filteredSections) {
        const el = document.getElementById(sec.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          // If section top has scrolled past or is near the threshold
          if (rect.top <= topThreshold) {
            currentSectionId = sec.id;
          }
        }
      }

      if (currentSectionId) {
        setActiveSectionId(currentSectionId);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Run on mount or search filter change
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (manualScrollTimerRef.current) {
        clearTimeout(manualScrollTimerRef.current);
      }
    };
  }, [filteredSections]);

  // Keep active sidebar button visible inside the sidebar scroll container
  useEffect(() => {
    if (activeSectionId && sidebarNavRef.current) {
      const activeBtn = sidebarNavRef.current.querySelector<HTMLElement>(
        `[data-section-id="${activeSectionId}"]`
      );
      if (activeBtn) {
        const container = sidebarNavRef.current;
        const btnTop = activeBtn.offsetTop;
        const btnHeight = activeBtn.offsetHeight;
        const containerScrollTop = container.scrollTop;
        const containerHeight = container.clientHeight;

        if (btnTop < containerScrollTop || btnTop + btnHeight > containerScrollTop + containerHeight) {
          activeBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      }
    }
  }, [activeSectionId]);

  return (
    <div className={cn("space-y-8 pb-16 pt-2 sm:pt-4 max-w-7xl mx-auto", !isAuthenticated && "px-4 sm:px-6 pt-6 sm:pt-8")}>
      {/* Unauthenticated Top Navigation Bar */}
      {!isAuthenticated && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-200/80 shadow-xs mb-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              Ω
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 leading-tight">Omni Platform</h2>
              <p className="text-[10px] text-gray-500">Official Documentation & User Manual</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="outline" size="sm" className="text-xs">
                Log In
              </Button>
            </Link>
            <Link to="/signup">
              <Button variant="primary" size="sm" className="text-xs">
                Start Free Trial
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Top Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 p-8 sm:p-10 text-white shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-500/20 border border-primary-400/30 text-primary-300 text-xs font-semibold backdrop-blur-md">
            <BookOpen className="w-3.5 h-3.5 text-primary-400" />
            <span>Complete Platform User Manual & Flow Guide</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Omni Platform Documentation & Feature Manual
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Everything you need to master customer messaging: connect official Meta WhatsApp Cloud API channels,
            train AI Copilot with your documents, construct visual automation flows, broadcast campaigns, and scale your sales pipeline.
          </p>

          {/* Real-time Search Box */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search features, WhatsApp setup, Flow builder, APIs, Webhooks, RAG..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white bg-slate-700 px-2 py-1 rounded-md"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <Button
                variant="primary"
                onClick={() => window.print()}
                icon={<Printer className="w-4 h-4" />}
                className="bg-primary-600 hover:bg-primary-500 text-xs font-semibold py-3.5 px-4 rounded-2xl shadow-lg"
              >
                Print / PDF
              </Button>
              {isAuthenticated && (
                <Link to="/support">
                  <Button
                    variant="outline"
                    icon={<LifeBuoy className="w-4 h-4" />}
                    className="bg-transparent border-slate-500 text-slate-100 hover:bg-slate-800 text-xs font-semibold py-3.5 px-4 rounded-2xl"
                  >
                    Get Support
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Quick Stats Badges */}
          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Version 3.4.0 (Enterprise)
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60">
              <Globe className="w-3.5 h-3.5 text-primary-400" />
              Official Meta Tech Provider API
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60">
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              Per-workspace data isolation
            </span>
          </div>
        </div>
      </div>

      {/* Category Pills Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide border-b border-gray-200/80">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 shrink-0',
                isSelected
                  ? 'bg-primary-600 text-white shadow-md shadow-primary-600/20'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200/70'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Main Layout Grid: Sidebar Navigation + Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sticky Table of Contents (Desktop) */}
        <div className="hidden lg:block lg:col-span-4 sticky top-20 space-y-4">
          <Card className="p-4 bg-white border border-gray-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-primary-600" />
                Table of Contents
              </span>
              <Badge variant="secondary" size="sm" className="text-[10px]">
                {filteredSections.length} Chapters
              </Badge>
            </div>

            <nav ref={sidebarNavRef} className="space-y-1 max-h-[70vh] overflow-y-auto pr-1">
              {filteredSections.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeSectionId === sec.id;
                return (
                  <button
                    key={sec.id}
                    data-section-id={sec.id}
                    onClick={() => scrollToSection(sec.id)}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-left transition-all group',
                      isActive
                        ? 'bg-primary-50 text-primary-700 font-bold border border-primary-200 shadow-xs'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    )}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-600')} />
                      <span className="truncate">{sec.title}</span>
                    </div>
                    {sec.badge && (
                      <span className={cn('text-[9px] px-1.5 py-0.5 rounded-full uppercase tracking-wider font-bold shrink-0', isActive ? 'bg-primary-200 text-primary-800' : 'bg-gray-100 text-gray-600')}>
                        {sec.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </Card>

          {/* Quick Help Card */}
          <Card className="p-4 bg-gradient-to-br from-indigo-50 to-primary-50 border border-indigo-100 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-primary-600 text-white flex items-center justify-center shadow-sm">
                <LifeBuoy className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-900">Need Live Assistance?</h4>
                <p className="text-[11px] text-gray-500">Our engineering team is ready 24/7</p>
              </div>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              If you have a customized integration, custom CRM connector, or enterprise SLA need, open a support ticket.
            </p>
            <Link to="/support" className="block">
              <Button variant="primary" size="sm" className="w-full text-xs font-semibold">
                Open Support Ticket
              </Button>
            </Link>
          </Card>
        </div>

        {/* Right Content Stream (Col 8) */}
        <div className="lg:col-span-8 space-y-12">
          {/* ========================================================================= */}
          {/* CHAPTER 1: GETTING STARTED & ARCHITECTURE */}
          {/* ========================================================================= */}
          <section id="getting-started" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center font-bold">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapter 1: Getting Started & System Architecture</h2>
                <p className="text-xs text-gray-500">Understanding how messages flow from channels to your team and AI automations.</p>
              </div>
            </div>

            {/* Architecture Flow Card */}
            <Card className="p-6 bg-slate-900 text-white border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-primary-400" />
                  <span className="text-xs font-bold text-primary-300 uppercase tracking-wider">End-to-End System Flow</span>
                </div>
                <Badge variant="purple" size="sm" className="bg-purple-900/60 text-purple-300">
                  Real-Time Event Engine
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-center text-xs pt-2">
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-1.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                    <Radio className="w-4 h-4" />
                  </div>
                  <p className="font-bold text-slate-200">1. Inbound Ingestion</p>
                  <p className="text-[11px] text-slate-400">WhatsApp Cloud API / Telegram / Webchat Webhook</p>
                </div>

                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-1.5">
                  <div className="w-8 h-8 rounded-lg bg-primary-500/20 text-primary-400 flex items-center justify-center mx-auto">
                    <Workflow className="w-4 h-4" />
                  </div>
                  <p className="font-bold text-slate-200">2. Flow Engine</p>
                  <p className="text-[11px] text-slate-400">Trigger matching, keyword intent, or RAG AI query</p>
                </div>

                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-1.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <p className="font-bold text-slate-200">3. Team Inbox</p>
                  <p className="text-[11px] text-slate-400">Live agent socket, AI Copilot assist, staff notes</p>
                </div>

                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-1.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                    <KanbanSquare className="w-4 h-4" />
                  </div>
                  <p className="font-bold text-slate-200">4. CRM & Sales</p>
                  <p className="text-[11px] text-slate-400">Deals Kanban, Order generation, customer tags</p>
                </div>
              </div>
            </Card>

            {/* Interactive 5-Minute Launch Checklist */}
            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">5-Minute Workspace Launch Checklist</h3>
                  <p className="text-xs text-gray-500">Track your workspace setup progress step-by-step.</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-primary-600">{checklistPercentage}% Ready</span>
                  <div className="w-24 h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                    <div className="h-full bg-primary-600 transition-all duration-300" style={{ width: `${checklistPercentage}%` }} />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                {[
                  { id: 'step-1', title: '1. Configure Workspace Profile & Timezone', link: '/settings?tab=profile', desc: 'Set your business name, currency, and primary contact email.' },
                  { id: 'step-2', title: '2. Connect Your Official WhatsApp Channel (1-Click Embedded Signup or Manual)', link: '/channels', desc: 'Use 1-Click Facebook Login for Business popup or enter Meta Cloud API credentials.' },
                  { id: 'step-3', title: '3. Upload Company FAQs to AI Knowledge Base', link: '/knowledge-bases', desc: 'Upload PDF product catalogs, return policies, or pricing tables.' },
                  { id: 'step-4', title: '4. Build or Activate a Customer Welcome Flow', link: '/flows', desc: 'Choose a pre-built template to automate after-hours replies & lead capture.' },
                  { id: 'step-5', title: '5. Invite Support Agents & Assign RBAC Roles', link: '/settings?tab=team', desc: 'Add team members with Agent, Admin, or Viewer access.' },
                ].map((step) => (
                  <div
                    key={step.id}
                    onClick={() => toggleChecklistStep(step.id)}
                    className={cn(
                      'p-3 rounded-xl border flex items-start justify-between gap-3 cursor-pointer transition-colors',
                      checkedSteps[step.id] ? 'bg-emerald-50/50 border-emerald-200' : 'bg-gray-50/60 border-gray-200 hover:bg-gray-100/70'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn('w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border transition-colors', checkedSteps[step.id] ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-gray-300 bg-white')}>
                        {checkedSteps[step.id] && <Check className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <p className={cn('text-xs font-semibold', checkedSteps[step.id] ? 'text-emerald-900 line-through' : 'text-gray-900')}>
                          {step.title}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                    {isAuthenticated && (
                      <Link to={step.link} onClick={(e) => e.stopPropagation()} className="text-[11px] text-primary-600 hover:underline flex items-center gap-1 font-semibold shrink-0">
                        Go <ChevronRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            {/* Roles and Permissions Matrix */}
            <Card className="p-6 bg-white border border-gray-200 space-y-3">
              <h3 className="text-sm font-bold text-gray-900">Workspace RBAC Permission Roles</h3>
              <p className="text-xs text-gray-500">Every team member has scoped capabilities within their tenant boundary:</p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50/80 text-gray-700 font-bold">
                      <th className="p-2.5">Role</th>
                      <th className="p-2.5">Inbox & Chat</th>
                      <th className="p-2.5">Flow Builder</th>
                      <th className="p-2.5">Campaigns</th>
                      <th className="p-2.5">Billing & Settings</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-600">
                    <tr>
                      <td className="p-2.5 font-bold text-purple-700 flex items-center gap-1">
                        <Badge variant="purple" size="sm">Owner</Badge>
                      </td>
                      <td className="p-2.5 text-emerald-600 font-semibold">Full Access</td>
                      <td className="p-2.5 text-emerald-600 font-semibold">Full Access</td>
                      <td className="p-2.5 text-emerald-600 font-semibold">Full Access</td>
                      <td className="p-2.5 text-emerald-600 font-semibold">Owner Authority</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-primary-700">
                        <Badge variant="primary" size="sm">Admin</Badge>
                      </td>
                      <td className="p-2.5 text-emerald-600 font-semibold">Full Access</td>
                      <td className="p-2.5 text-emerald-600 font-semibold">Create & Edit</td>
                      <td className="p-2.5 text-emerald-600 font-semibold">Create & Broadcast</td>
                      <td className="p-2.5 text-amber-600">View Invoices / Manage Team</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-emerald-700">
                        <Badge variant="success" size="sm">Agent</Badge>
                      </td>
                      <td className="p-2.5 text-emerald-600 font-semibold">Assign & Reply</td>
                      <td className="p-2.5 text-gray-400">Read Only</td>
                      <td className="p-2.5 text-gray-400">Read Only</td>
                      <td className="p-2.5 text-rose-500">Restricted</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-gray-600">
                        <Badge variant="secondary" size="sm">Viewer</Badge>
                      </td>
                      <td className="p-2.5 text-gray-500">Read Only</td>
                      <td className="p-2.5 text-gray-400">Read Only</td>
                      <td className="p-2.5 text-gray-400">Read Only</td>
                      <td className="p-2.5 text-rose-500">Restricted</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </section>

          {/* ========================================================================= */}
          {/* CHAPTER 2: CHANNELS & WHATSAPP SETUP */}
          {/* ========================================================================= */}
          <section id="channels-setup" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Radio className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapter 2: Channels & Messaging Gateways</h2>
                <p className="text-xs text-gray-500">Connect Meta WhatsApp (1-Click Embedded Signup or Manual Cloud API), Telegram bots, and live chat widgets.</p>
              </div>
            </div>

            {/* 1-Click Meta WhatsApp Embedded Signup Feature Box */}
            <Card className="p-6 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 border border-emerald-200/80 space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-gray-900">1-Click Meta WhatsApp Embedded Signup (Recommended)</h3>
                      <Badge variant="success" size="sm" className="bg-emerald-600 text-white font-semibold text-[10px]">
                        Zero Manual API Setup
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5">
                      The official, fastest onboarding flow powered by Meta’s Facebook Login for Business &amp; WhatsApp Onboarding API.
                    </p>
                  </div>
                </div>
                {isAuthenticated && (
                  <Link to="/channels" className="shrink-0">
                    <Button variant="primary" size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
                      Launch Onboarding &rarr;
                    </Button>
                  </Link>
                )}
              </div>

              {/* Step-by-Step Embedded Signup Walkthrough */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 bg-white rounded-xl border border-emerald-100 shadow-2xs space-y-1.5">
                  <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <p className="font-bold text-gray-900">Click &amp; Authenticate</p>
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    On the Channels page, click <strong>"Connect WhatsApp (Meta Signup)"</strong>, then <strong>"Launch Meta Embedded Signup"</strong>. A secure Meta popup window appears.
                  </p>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-emerald-100 shadow-2xs space-y-1.5">
                  <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <p className="font-bold text-gray-900">Select WABA &amp; Phone</p>
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    Select your Meta Business Account (or create one instantly) and choose or register your verified business phone number via SMS OTP.
                  </p>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-emerald-100 shadow-2xs space-y-1.5">
                  <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                    3
                  </div>
                  <p className="font-bold text-gray-900">Automatic Channel Provisioning</p>
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    Omni Platform’s backend exchanges the one-time code for an access token, confirms the WABA ID &amp; Phone Number ID, registers the number, subscribes to its webhooks, and activates the channel. If Meta refuses any required step, no channel is created and you see the reason.
                  </p>
                </div>
              </div>

              {/* Technical Under-the-Hood Process */}
              <div className="p-4 bg-slate-900 text-slate-200 rounded-2xl space-y-2.5 font-mono text-[11px]">
                <div className="flex items-center justify-between text-slate-400 font-sans font-semibold text-xs border-b border-slate-800 pb-1.5">
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    How Embedded Signup Works Behind the Scenes
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">Meta Graph API v26.0</span>
                </div>
                <div className="space-y-1.5 text-slate-300">
                  <p><span className="text-emerald-400 font-bold">1. Frontend:</span> Meta JavaScript SDK returns a one-time code, and the popup sends <code>waba_id</code> and <code>phone_number_id</code> through a secure HTML5 <code>postMessage</code>.</p>
                  <p><span className="text-primary-400 font-bold">2. Token Exchange:</span> Backend calls <code>GET /oauth/access_token</code> with <code>client_id</code>, <code>client_secret</code>, and the one-time code. The token is stored encrypted (AES-256-GCM).</p>
                  <p><span className="text-indigo-400 font-bold">3. Verification:</span> Backend queries Meta <code>debug_token</code> to check which WhatsApp accounts the token can use. If the account ID sent by the browser is not one of them, the token’s own account is used instead.</p>
                  <p><span className="text-teal-400 font-bold">4. Cloud Registration:</span> Backend executes <code>POST /&#123;phone_number_id&#125;/register</code> with a random six-digit PIN stored encrypted with the channel. A failure here is shown as a warning but does not stop the connection.</p>
                  <p><span className="text-amber-400 font-bold">5. Webhook Subscription:</span> Backend executes <code>POST /&#123;waba_id&#125;/subscribed_apps</code>. If Meta refuses, onboarding stops and the channel is not created, because a channel that cannot receive messages would look active but stay silent.</p>
                </div>
              </div>
            </Card>

            {/* Before you connect: prerequisites */}
            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Before You Connect WhatsApp: Checklist</h3>
                  <p className="text-[11px] text-gray-500">Having these ready avoids most failed connections.</p>
                </div>
              </div>
              <ul className="space-y-2 text-xs text-gray-700 leading-relaxed list-disc list-inside">
                <li><strong>Your role:</strong> only a workspace <strong>Owner</strong> or <strong>Admin</strong> can connect a WhatsApp number or disconnect a channel.</li>
                <li><strong>Facebook account:</strong> sign in to the Meta popup with a Facebook account that manages the Meta Business (portfolio) that owns, or will own, the WhatsApp Business Account.</li>
                <li><strong>Phone number:</strong> use a number that can receive an SMS or voice call for verification. It must not be active in a regular WhatsApp or WhatsApp Business app.</li>
                <li><strong>Share the account:</strong> when Meta asks which WhatsApp Business Account to share with Omni Platform, keep it selected. If you skip it, messages cannot be sent or received and the connection stops with an error.</li>
                <li><strong>Pop-ups:</strong> allow pop-ups for this site. The Meta signup opens in a separate window.</li>
                <li><strong>One number, one workspace:</strong> connect each WhatsApp number to a single workspace. If the same number is connected to several workspaces, its incoming messages reach only one of them.</li>
                <li><strong>Capacity:</strong> to stay within Meta’s limits for onboarding new businesses, the platform accepts a limited number of new WhatsApp connections per rolling 7 days. If you see <em>"Onboarding capacity reached"</em>, try again later or contact support.</li>
                <li><strong>Reconnecting:</strong> to refresh an existing number, launch the signup again with the same number. This updates the channel and keeps its contacts and conversations. Do not use Disconnect for this (see below).</li>
              </ul>
            </Card>

            {/* Connection errors */}
            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">WhatsApp Connection Errors &amp; What To Do</h3>
                  <p className="text-[11px] text-gray-500">Messages you may see while connecting, and how to fix them.</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-gray-200 rounded-xl overflow-hidden">
                  <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-200">
                    <tr>
                      <th className="p-2.5 w-2/5">Message</th>
                      <th className="p-2.5">Meaning and fix</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-gray-600 text-[11px] align-top">
                    <tr>
                      <td className="p-2.5 font-medium text-gray-900">This Meta authorization code was already used or expired</td>
                      <td className="p-2.5">The one-time code from Meta works once and for a short time. Click <strong>Launch Meta Embedded Signup</strong> again and finish the popup without pausing.</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium text-gray-900">Could not determine WhatsApp Business Account (WABA) ID from Meta</td>
                      <td className="p-2.5">The account was not shared with Omni Platform. Launch again and keep the WhatsApp Business Account selected when Meta asks.</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium text-gray-900">Could not determine WhatsApp Phone Number ID from Meta</td>
                      <td className="p-2.5">No phone number was added or verified in the popup. Add and verify a number, then launch again.</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium text-gray-900">Meta refused the webhook subscription for this WhatsApp account … Diagnosis: …</td>
                      <td className="p-2.5">Meta would not let Omni Platform receive this account’s messages, so no channel was created. The <strong>Diagnosis</strong> part says why (see the list below). Send it to your platform administrator or support.</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium text-gray-900">Could not reach Meta to subscribe to WhatsApp webhooks</td>
                      <td className="p-2.5">A temporary connection problem with Meta. Wait a minute and launch again.</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium text-gray-900">Onboarding capacity reached: x/y in the last 7 days</td>
                      <td className="p-2.5">The platform’s weekly limit for new WhatsApp connections is used up. Try again later or contact support.</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium text-gray-900">The number is connected, but Meta did not confirm its registration for the Cloud API</td>
                      <td className="p-2.5">The channel was saved, but Meta did not confirm the number is ready. If messages do not send, launch the signup again or check the number’s status in WhatsApp Manager.</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-medium text-gray-900">Connected, but customer messages never arrive</td>
                      <td className="p-2.5">With Embedded Signup, launch the signup again to renew the webhook subscription. With a manual setup, check the Callback URL, the verify token, and that the <code>messages</code> field is subscribed (see the manual setup below).</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-[11px] text-gray-700 leading-relaxed">
                <p className="font-bold text-gray-900 text-xs">Reading the “Diagnosis” line (for platform administrators)</p>
                <ul className="list-disc list-inside space-y-1">
                  <li><strong>token valid: false</strong>: the one-time code expired or was already used. Launch the signup again.</li>
                  <li><strong>issued by a different app</strong>: <code>META_APP_ID</code> and <code>META_APP_SECRET</code> on the server do not belong to the Meta app the signup popup uses.</li>
                  <li><strong>WhatsApp permissions: none</strong> or <strong>accounts granted: none</strong>: the Embedded Signup configuration (<code>META_EMBEDDED_SIGNUP_CONFIG_ID</code>) does not request the WhatsApp permissions, or the person did not grant the account in the popup.</li>
                  <li><strong>requested account … is not among them</strong>: the account sent by the browser is not one the token can use. The server then uses the token’s own account, so this only appears if the token has no account at all.</li>
                  <li><strong>Everything looks correct but Meta still refuses</strong>: while the Meta app is in Development mode, only people with a role on the app (Admin, Developer or Tester under <em>App roles → Roles</em>) can complete the signup. Add the person, or switch the app to Live. The WhatsApp Business Account must also belong to a business the app can access.</li>
                </ul>
              </div>
            </Card>

            {/* Disconnecting */}
            <Card className="p-6 bg-white border border-red-100 space-y-3">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="w-9 h-9 rounded-xl bg-red-100 text-red-700 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Disconnecting a Channel</h3>
                  <p className="text-[11px] text-gray-500">Open the channel’s <strong>Settings</strong> and use <strong>Disconnect Channel</strong> (Owner or Admin only).</p>
                </div>
              </div>
              <ul className="space-y-1.5 text-xs text-gray-700 leading-relaxed list-disc list-inside">
                <li>Omni Platform stops receiving messages for that WhatsApp account. When no other channel in your workspace uses the same WhatsApp Business Account, it also asks Meta to stop sending that account’s webhooks.</li>
                <li>The channel stays in the list with the status <strong>Disconnected</strong>. Its stored access token is removed, its default flow is unlinked, nothing can be sent through it, and campaigns that use it do not run.</li>
                <li>The contacts, conversations and campaigns of that channel stay in your workspace, so you can still read the history.</li>
                <li>To connect again, use <strong>Reconnect with Meta</strong> on the channel card and finish the signup with the same WhatsApp number: the same channel is revived and its history is attached again. A Telegram bot reconnects as a new channel.</li>
                <li>A number that is disconnected here can be connected in another workspace. A number that is connected in another workspace cannot be connected here until that workspace disconnects it.</li>
                <li>Your WhatsApp number and Business Account stay in your Meta account and are not deleted. To erase the stored personal data, use the privacy tools in Settings (see Chapter 9).</li>
              </ul>
            </Card>

            {/* Manual Meta Developers Setup & Comparison */}
            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Alternative: Manual Meta Developers App Configuration</h3>
                    <p className="text-[11px] text-gray-500">For enterprise engineering teams bringing pre-existing standalone Meta Apps.</p>
                  </div>
                </div>
                <Badge variant="purple" size="sm">Advanced</Badge>
              </div>

              <div className="space-y-3 text-xs text-gray-700 leading-relaxed">
                <div className="p-3 bg-gray-50 rounded-xl space-y-1.5 border border-gray-100">
                  <p className="font-bold text-gray-900">Step 1: Create a Meta Developer App</p>
                  <p>Visit <a href="https://developers.facebook.com" target="_blank" rel="noopener noreferrer" className="text-primary-600 underline">developers.facebook.com</a>, create a "Business" type app, and add the "WhatsApp" product.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl space-y-1.5 border border-gray-100">
                  <p className="font-bold text-gray-900">Step 2: Retrieve Credentials</p>
                  <p>Navigate to <strong>WhatsApp &gt; API Setup</strong> and copy your <code>Phone Number ID</code>, <code>WhatsApp Business Account ID (WABA ID)</code>, and generate a <strong>System User Permanent Access Token</strong> with both <code>whatsapp_business_messaging</code> (send and receive messages) and <code>whatsapp_business_management</code> (create, list and delete templates, read number details) permissions.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl space-y-1.5 border border-gray-100">
                  <p className="font-bold text-gray-900">Step 3: Configure Omni Platform Webhook in Meta</p>
                  <p>In your Meta App Dashboard under WhatsApp &gt; Configuration, configure:</p>
                  <div className="p-2.5 bg-slate-900 text-slate-200 rounded-lg font-mono text-[11px] flex items-center justify-between mt-1">
                    <span>Callback URL: https://api.yourdomain.com/webhooks/whatsapp</span>
                    <button
                      onClick={() => handleCopyCode('wa-webhook', 'https://api.yourdomain.com/webhooks/whatsapp')}
                      className="text-primary-400 hover:text-white"
                      aria-label="Copy callback URL"
                    >
                      {copiedCodeId === 'wa-webhook' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="pt-1">Replace <code>api.yourdomain.com</code> with your Omni Platform API address. Register this app-level URL without a channel ID; incoming messages are matched to the right channel by the phone number in each event.</p>
                  <p><strong>Verify token:</strong> enter the value your platform administrator set as <code>WHATSAPP_WEBHOOK_VERIFY_TOKEN</code> on the server. Meta calls the URL once to check it, and saving fails if it does not match.</p>
                  <p>Subscribe to the <code>messages</code> and <code>message_template_status_update</code> webhook fields. The second one is what shows template approvals and rejections in your workspace.</p>
                </div>
              </div>

              {/* Comparison Table */}
              <div className="pt-2 border-t border-gray-100 space-y-2">
                <h4 className="text-xs font-bold text-gray-900">Comparison: 1-Click Embedded Signup vs. Manual Credentials</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-gray-200 rounded-xl overflow-hidden">
                    <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-200">
                      <tr>
                        <th className="p-2.5">Feature &amp; Workflow</th>
                        <th className="p-2.5 text-emerald-700">1-Click Embedded Signup</th>
                        <th className="p-2.5 text-slate-700">Manual Meta App</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-gray-600 text-[11px]">
                      <tr>
                        <td className="p-2.5 font-medium text-gray-900">Setup Time</td>
                        <td className="p-2.5 text-emerald-700 font-semibold">&lt; 30 Seconds</td>
                        <td className="p-2.5">15 - 30 Minutes</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-medium text-gray-900">Meta Developer Portal Required</td>
                        <td className="p-2.5 text-emerald-700 font-semibold">No (Client uses normal FB login)</td>
                        <td className="p-2.5">Yes (Developer App creation)</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-medium text-gray-900">Token Refresh / Expiration</td>
                        <td className="p-2.5 text-emerald-700 font-semibold">Issued by Meta for your business; launch the signup again if access is revoked</td>
                        <td className="p-2.5">You create, store and rotate the System User token yourself</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-medium text-gray-900">Webhook Configuration</td>
                        <td className="p-2.5 text-emerald-700 font-semibold">Subscribed automatically (the connection stops if Meta refuses)</td>
                        <td className="p-2.5">Manual URL &amp; Verify Token paste</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* WhatsApp Quality & Tier Reference */}
              <div className="pt-2 border-t border-gray-100 space-y-2">
                <h4 className="text-xs font-bold text-gray-900">Meta Messaging Tier Limits (Reference)</h4>
                <p className="text-[11px] text-gray-500">
                  Meta sets and changes these limits and decides when a number moves up. Treat the figures below as an example, and check the number’s current limit and quality rating in WhatsApp Manager.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                  <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-200">
                    <span className="font-bold text-emerald-600 block">Tier 1</span>
                    <span className="text-[11px] text-gray-500">1,000 unique recipients / 24h</span>
                  </div>
                  <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-200">
                    <span className="font-bold text-primary-600 block">Tier 2</span>
                    <span className="text-[11px] text-gray-500">10,000 unique recipients / 24h</span>
                  </div>
                  <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-200">
                    <span className="font-bold text-indigo-600 block">Tier 3</span>
                    <span className="text-[11px] text-gray-500">100,000 unique recipients / 24h</span>
                  </div>
                  <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-200">
                    <span className="font-bold text-purple-600 block">Tier 4</span>
                    <span className="text-[11px] text-gray-500">Unlimited recipients / 24h</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Telegram Bot Setup */}
            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-500 text-white flex items-center justify-center shadow-sm">
                    <Send className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Telegram Bot Gateway Integration</h3>
                    <p className="text-[11px] text-gray-500">Connect automated customer support bots via Telegram BotFather API</p>
                  </div>
                </div>
                <Badge variant="primary" size="sm">Instant Setup</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
                  <span className="font-bold text-gray-900 block">1. Open @BotFather</span>
                  <p className="text-[11px] text-gray-600">
                    Open Telegram and message <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="text-primary-600 underline font-semibold">@BotFather</a>.
                  </p>
                </div>
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
                  <span className="font-bold text-gray-900 block">2. Run /newbot</span>
                  <p className="text-[11px] text-gray-600">
                    Type <code>/newbot</code>, choose a bot name and unique username ending in <code>bot</code>, and copy the API token.
                  </p>
                </div>
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
                  <span className="font-bold text-gray-900 block">3. Connect in Omni Platform</span>
                  <p className="text-[11px] text-gray-600">
                    Paste the Bot Token into Channels &gt; Connect Telegram. Webhooks are configured automatically.
                  </p>
                </div>
              </div>
            </Card>

            {/* ========================================================================= */}
            {/* LIVE WEBCHAT CHANNELS & 1-LINE WEBSITE EMBED INTEGRATION */}
            {/* ========================================================================= */}
            <Card className="p-6 bg-gradient-to-br from-indigo-50/60 via-white to-primary-50/40 border border-indigo-100 space-y-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-gray-900">Live Webchat Widget &amp; 1-Line Website Embed</h3>
                      <Badge variant="primary" size="sm" className="bg-indigo-600 text-white font-semibold text-[10px]">
                        Universal Embed
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Embed real-time, zero-PII live chat on any website header or body in seconds with WebSocket streaming.
                    </p>
                  </div>
                </div>
                {isAuthenticated && (
                  <Link to="/channels" className="shrink-0">
                    <Button variant="primary" size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
                      Create Webchat Channel &rarr;
                    </Button>
                  </Link>
                )}
              </div>

              {/* Step-by-Step Webchat Channel Creation Flow */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  4-Step Webchat Channel Creation &amp; Deployment Flow
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {/* Step 1 */}
                  <div className="p-4 bg-white rounded-xl border border-gray-200/90 shadow-2xs space-y-2 relative group hover:border-indigo-300 transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                      1
                    </div>
                    <p className="font-bold text-gray-900 text-xs">Create Channel</p>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      Navigate to <strong>Channels</strong> &gt; switch to <strong>"Live Webchat Widgets"</strong> tab &gt; click <strong>"+ Create Webchat Widget"</strong>.
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="p-4 bg-white rounded-xl border border-gray-200/90 shadow-2xs space-y-2 relative group hover:border-indigo-300 transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                      2
                    </div>
                    <p className="font-bold text-gray-900 text-xs">Customize Brand</p>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      Choose primary theme color, brand title, online subtitle, friendly greeting message, avatar logo, and launcher position (Bottom-Right or Bottom-Left).
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="p-4 bg-white rounded-xl border border-gray-200/90 shadow-2xs space-y-2 relative group hover:border-indigo-300 transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                      3
                    </div>
                    <p className="font-bold text-gray-900 text-xs">Security &amp; Domains</p>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      Restrict widget initialization to your verified domain names (e.g., <code>https://mybrand.com</code>) or leave as <code>*</code> for universal access.
                    </p>
                  </div>

                  {/* Step 4 */}
                  <div className="p-4 bg-white rounded-xl border border-gray-200/90 shadow-2xs space-y-2 relative group hover:border-indigo-300 transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                      4
                    </div>
                    <p className="font-bold text-gray-900 text-xs">Instant Script on Card</p>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      Omni Platform displays the complete <code>&lt;script&gt;</code> embed snippet directly on the created widget card with a <strong>1-Click Copy</strong> button!
                    </p>
                  </div>
                </div>
              </div>

              {/* Ready-to-Use Website Embed Script Banner */}
              <div className="p-4 bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Code className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold text-slate-200">The 1-Line Universal HTML Embed Snippet</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode('doc-main-webchat-script', `<script src="${window.location.origin}/api/webchat/embed.js?key=demo_wb_live_9a8f7c6e5d" async defer></script>`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    {copiedCodeId === 'doc-main-webchat-script' ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCodeId === 'doc-main-webchat-script' ? 'Copied to Clipboard!' : 'Copy Script Tag'}</span>
                  </button>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/90 font-mono text-xs text-indigo-300 overflow-x-auto leading-relaxed select-all">
                  <code>{`<script src="${window.location.origin}/api/webchat/embed.js?key=YOUR_WIDGET_KEY" async defer></script>`}</code>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-400 pt-1">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Paste in website <code className="text-slate-300 font-mono">&lt;head&gt;</code> or <code className="text-slate-300 font-mono">&lt;body&gt;</code></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span><code className="text-slate-300 font-mono">async defer</code> non-blocking script</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Zero CSS or JS style conflicts</span>
                  </div>
                </div>
              </div>

              {/* Interactive Platform-Specific Integration Guides */}
              <div className="space-y-4 pt-2 border-t border-indigo-100/80">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-indigo-600" />
                      Platform-Specific Installation Guides &amp; Snippets
                    </h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">Select your website CMS, e-commerce platform, or frontend framework:</p>
                  </div>

                  {/* Platform Tab Switcher */}
                  <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl border border-gray-200 text-xs overflow-x-auto">
                    {[
                      { id: 'html', label: 'HTML / Static' },
                      { id: 'wordpress', label: 'WordPress / WooCommerce' },
                      { id: 'shopify', label: 'Shopify' },
                      { id: 'nextjs', label: 'Next.js & React' },
                      { id: 'webflow', label: 'Webflow / Wix' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setWebchatEmbedPlatform(tab.id as any)}
                        className={cn(
                          'px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap cursor-pointer text-xs',
                          webchatEmbedPlatform === tab.id
                            ? 'bg-white text-indigo-600 shadow-xs'
                            : 'text-gray-600 hover:text-gray-900'
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab 1: Plain HTML / Static Website */}
                {webchatEmbedPlatform === 'html' && (
                  <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="primary" size="sm">HTML5 / Static</Badge>
                        <span className="text-xs font-bold text-gray-900">Vanilla HTML, PHP, Laravel, or Static Site</span>
                      </div>
                      <button
                        onClick={() => handleCopyCode('html-embed-full', `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>My Website</title>
  <!-- Omni Platform Live Webchat Widget -->
  <script src="${window.location.origin}/api/webchat/embed.js?key=${simWidgetKey}" async defer></script>
</head>
<body>
  <h1>Welcome to Our Store</h1>
</body>
</html>`)}
                        className="text-xs text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-1"
                      >
                        {copiedCodeId === 'html-embed-full' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy Full HTML Sample</span>
                      </button>
                    </div>
                    <ol className="list-decimal list-inside text-xs text-gray-600 space-y-1 leading-relaxed">
                      <li>Open your website's root HTML file (e.g. <code>index.html</code>, <code>header.php</code>, or master template).</li>
                      <li>Paste the <code>&lt;script&gt;</code> tag inside the <code>&lt;head&gt;</code> section or right above the closing <code>&lt;/body&gt;</code> tag.</li>
                      <li>Save and refresh your browser. The live chat bubble will render in the bottom corner immediately!</li>
                    </ol>
                    <div className="p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-[11px] overflow-x-auto border border-slate-800">
                      <pre>{`<!-- Omni Platform Live Webchat Widget -->
<script src="${window.location.origin}/api/webchat/embed.js?key=${simWidgetKey}" async defer></script>`}</pre>
                    </div>
                  </div>
                )}

                {/* Tab 2: WordPress / WooCommerce */}
                {webchatEmbedPlatform === 'wordpress' && (
                  <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="purple" size="sm">WordPress / WooCommerce</Badge>
                        <span className="text-xs font-bold text-gray-900">WordPress Header &amp; Footer Integration</span>
                      </div>
                      <button
                        onClick={() => handleCopyCode('wp-embed-php', `// Add this snippet to your child theme's functions.php file
add_action('wp_head', function() {
    ?>
    <!-- Omni Platform Live Webchat Widget -->
    <script src="${window.location.origin}/api/webchat/embed.js?key=${simWidgetKey}" async defer></script>
    <?php
});`)}
                        className="text-xs text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-1"
                      >
                        {copiedCodeId === 'wp-embed-php' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy functions.php Code</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1.5">
                        <p className="font-bold text-gray-900">Method A: Using WPCode Plugin (Easiest)</p>
                        <ol className="list-decimal list-inside text-gray-600 space-y-1 text-[11px]">
                          <li>Install the free <strong>"WPCode"</strong> (Insert Headers and Footers) plugin.</li>
                          <li>Go to <strong>Code Snippets &gt; Header &amp; Footer</strong> in WP Admin.</li>
                          <li>Paste the embed script into the <strong>Header</strong> box and click <strong>Save Changes</strong>.</li>
                        </ol>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1.5">
                        <p className="font-bold text-gray-900">Method B: Child Theme functions.php</p>
                        <p className="text-gray-600 text-[11px]">
                          Add a WordPress action hook into your active child theme's <code>functions.php</code> file:
                        </p>
                      </div>
                    </div>
                    <div className="p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-[11px] overflow-x-auto border border-slate-800">
                      <pre>{`add_action('wp_head', function() {
    ?>
    <script src="${window.location.origin}/api/webchat/embed.js?key=${simWidgetKey}" async defer></script>
    <?php
});`}</pre>
                    </div>
                  </div>
                )}

                {/* Tab 3: Shopify */}
                {webchatEmbedPlatform === 'shopify' && (
                  <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="success" size="sm">Shopify</Badge>
                        <span className="text-xs font-bold text-gray-900">Liquid Theme Layout Integration</span>
                      </div>
                      <button
                        onClick={() => handleCopyCode('shopify-embed-code', `<!-- Omni Platform Webchat on Shopify -->\n<script src="${window.location.origin}/api/webchat/embed.js?key=${simWidgetKey}" async defer></script>`)}
                        className="text-xs text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-1"
                      >
                        {copiedCodeId === 'shopify-embed-code' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy Liquid Snippet</span>
                      </button>
                    </div>
                    <ol className="list-decimal list-inside text-xs text-gray-600 space-y-1.5 leading-relaxed">
                      <li>In your Shopify Admin dashboard, go to <strong>Online Store &gt; Themes</strong>.</li>
                      <li>Click <strong>... (Actions) &gt; Edit code</strong> next to your published theme.</li>
                      <li>In the file tree under <strong>Layout</strong>, click <code>theme.liquid</code>.</li>
                      <li>Scroll to the bottom of the file and paste the snippet right above the closing <code>&lt;/body&gt;</code> or <code>&lt;/head&gt;</code> tag.</li>
                      <li>Click <strong>Save</strong>. The webchat will immediately be active across all product and checkout pages!</li>
                    </ol>
                    <div className="p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-[11px] overflow-x-auto border border-slate-800">
                      <pre>{`<!-- Shopify theme.liquid Layout -->
<script src="${window.location.origin}/api/webchat/embed.js?key=${simWidgetKey}" async defer></script>`}</pre>
                    </div>
                  </div>
                )}

                {/* Tab 4: Next.js & React */}
                {webchatEmbedPlatform === 'nextjs' && (
                  <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="purple" size="sm">Next.js &amp; React</Badge>
                        <span className="text-xs font-bold text-gray-900">App Router &amp; Pages Router next/script</span>
                      </div>
                      <button
                        onClick={() => handleCopyCode('nextjs-embed-code', `// app/layout.tsx (Next.js App Router)
import Script from 'next/script';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script
          src="${window.location.origin}/api/webchat/embed.js?key=${simWidgetKey}"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}`)}
                        className="text-xs text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-1"
                      >
                        {copiedCodeId === 'nextjs-embed-code' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy Next.js layout.tsx</span>
                      </button>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      For optimal performance and zero impact on First Contentful Paint (FCP), use Next.js's built-in <code>next/script</code> component with <code>strategy="lazyOnload"</code>:
                    </p>
                    <div className="p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-[11px] overflow-x-auto border border-slate-800">
                      <pre>{`// app/layout.tsx (Next.js 13/14/15 App Router)
import Script from 'next/script';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script
          src="${window.location.origin}/api/webchat/embed.js?key=${simWidgetKey}"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}`}</pre>
                    </div>
                  </div>
                )}

                {/* Tab 5: Webflow & No-Code CMS */}
                {webchatEmbedPlatform === 'webflow' && (
                  <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" size="sm">Webflow / Wix / Squarespace</Badge>
                        <span className="text-xs font-bold text-gray-900">Custom Code Header Injection</span>
                      </div>
                      <button
                        onClick={() => handleCopyCode('webflow-embed-code', `<script src="${window.location.origin}/api/webchat/embed.js?key=${simWidgetKey}" async defer></script>`)}
                        className="text-xs text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-1"
                      >
                        {copiedCodeId === 'webflow-embed-code' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Copy Snippet</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
                        <p className="font-bold text-gray-900">Webflow Instructions</p>
                        <p className="text-[11px] text-gray-600 leading-relaxed">
                          Open <strong>Project Settings &gt; Custom Code</strong>. In the <strong>Head Code</strong> or <strong>Footer Code</strong> box, paste the script and click <strong>Save &amp; Publish</strong>.
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
                        <p className="font-bold text-gray-900">Wix &amp; Squarespace Instructions</p>
                        <p className="text-[11px] text-gray-600 leading-relaxed">
                          In your site dashboard, navigate to <strong>Settings &gt; Custom Code</strong>, click <strong>+ Add Custom Code</strong>, paste the script, and select <strong>Apply to All Pages &gt; Head</strong>.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Technical Under-the-Hood Specs */}
              <div className="p-4 bg-slate-900 text-slate-200 rounded-2xl space-y-2.5 font-mono text-[11px]">
                <div className="flex items-center justify-between text-slate-400 font-sans font-semibold text-xs border-b border-slate-800 pb-1.5">
                  <span className="flex items-center gap-1.5 text-indigo-400">
                    <Shield className="w-3.5 h-3.5" />
                    Webchat Technical Architecture &amp; Privacy Shield
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">Isolated Iframe &amp; postMessage</span>
                </div>
                <div className="space-y-1.5 text-slate-300">
                  <p><span className="text-indigo-400 font-bold">1. Sandboxed Iframe:</span> Script dynamically mounts an isolated iframe with zero style leakage or DOM pollution on your host website.</p>
                  <p><span className="text-emerald-400 font-bold">2. Responsive postMessage:</span> Dispatches <code>omni-webchat-resize</code> events to smoothly expand from a 70x70px launcher bubble to a 420x680px chat container.</p>
                  <p><span className="text-primary-400 font-bold">3. Zero-PII Visitor JWT:</span> Issues a 30-day stateless visitor token (<code>role: 'visitor'</code>) for conversation persistence without database bloat.</p>
                  <p><span className="text-amber-400 font-bold">4. Strict Zero-Leak Notes:</span> Internal staff notes (<code>is_internal: true</code>) are scrubbed at the socket layer and NEVER transmitted to webchat visitors.</p>
                </div>
              </div>
            </Card>
          </section>

          {/* ========================================================================= */}
          {/* CHAPTER 3: TEAM INBOX & ROUTING */}
          {/* ========================================================================= */}
          <section id="team-inbox" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapter 3: Omnichannel Team Inbox & Routing</h2>
                <p className="text-xs text-gray-500">Collaborative live chat, ticket statuses, agent skills routing, and private staff notes.</p>
              </div>
            </div>

            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <h3 className="text-sm font-bold text-gray-900">Conversation Lifecycles & State Transitions</h3>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                  <Badge variant="warning" size="sm">Unassigned</Badge>
                  <p className="text-[11px] text-gray-600">New customer message waiting for automated flow resolution or human agent pickup.</p>
                </div>

                <div className="p-3 bg-primary-50 border border-primary-200 rounded-xl space-y-1">
                  <Badge variant="primary" size="sm">Open</Badge>
                  <p className="text-[11px] text-gray-600">Assigned to an active agent currently in live dialogue with the customer.</p>
                </div>

                <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl space-y-1">
                  <Badge variant="purple" size="sm">Pending</Badge>
                  <p className="text-[11px] text-gray-600">Waiting for customer reply or payment confirmation before next action.</p>
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                  <Badge variant="success" size="sm">Resolved</Badge>
                  <p className="text-[11px] text-gray-600">Issue successfully resolved. Archived until customer sends another message.</p>
                </div>
              </div>

              {/* Zero-Leak Internal Staff Notes Guarantee */}
              <div className="p-4 bg-slate-900 text-white rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Zero-Leak Internal Staff Notes</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Agents can post internal yellow notes (<code>isInternalNote: true</code>) inside any conversation thread to collaborate with teammates, supervisors, or billing specialists.
                  These notes are <strong>strictly filtered by the backend WebSocket gateway</strong> and will NEVER be transmitted to customer mobile devices or external webhooks.
                </p>
              </div>
            </Card>
          </section>

          {/* ========================================================================= */}
          {/* CHAPTER 4: AI COPILOT & RAG */}
          {/* ========================================================================= */}
          <section id="ai-copilot" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapter 4: AI Copilot, RAG & Knowledge Bases</h2>
                <p className="text-xs text-gray-500">Train intelligent chatbots using your company documents with vector embeddings and grounding.</p>
              </div>
            </div>

            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">How Retrieval-Augmented Generation (RAG) Works</h3>
                  <p className="text-xs text-gray-500">Prevent hallucinations by anchoring responses strictly in verified company knowledge.</p>
                </div>
                <Badge variant="purple" size="sm">Hybrid LLM Engine</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
                  <Database className="w-4 h-4 text-purple-600" />
                  <p className="font-bold text-gray-900">1. Document Chunking</p>
                  <p className="text-[11px] text-gray-600">PDFs, Word docs, and FAQs are split into semantic chunks with 1536-dim vector embeddings.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
                  <Search className="w-4 h-4 text-primary-600" />
                  <p className="font-bold text-gray-900">2. Cosine Similarity</p>
                  <p className="text-[11px] text-gray-600">When a user asks a question, the top 3-5 most relevant passages are retrieved with cosine score &gt; 0.70.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <p className="font-bold text-gray-900">3. Grounded Synthesis</p>
                  <p className="text-[11px] text-gray-600">The LLM synthesizes an accurate, multilingual reply citing the retrieved knowledge chunks.</p>
                </div>
              </div>

              {/* AI Modes Toggle Table */}
              <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-100 space-y-2">
                <h4 className="text-xs font-bold text-purple-950">AI Operational Modes</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-purple-200/60 shadow-xs">
                    <p className="font-bold text-gray-900 flex items-center gap-1.5">
                      <Bot className="w-3.5 h-3.5 text-purple-600" />
                      Auto-Pilot Mode
                    </p>
                    <p className="text-[11px] text-gray-600 mt-1">
                      AI directly responds to incoming customer inquiries 24/7. If confidence is below threshold, it escalates to a human queue.
                    </p>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-purple-200/60 shadow-xs">
                    <p className="font-bold text-gray-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-primary-600" />
                      Copilot (Agent Assist) Mode
                    </p>
                    <p className="text-[11px] text-gray-600 mt-1">
                      AI quietly drafts suggested responses in the agent's composer. The agent reviews, edits, and clicks "Send" with 1 click.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* ========================================================================= */}
          {/* CHAPTER 5: VISUAL FLOW BUILDER */}
          {/* ========================================================================= */}
          <section id="flow-builder" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <Workflow className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapter 5: Visual Flow Builder & Automations</h2>
                <p className="text-xs text-gray-500">Construct visual conversation graphs with triggers, branching conditions, buttons, and API nodes.</p>
              </div>
            </div>

            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <h3 className="text-sm font-bold text-gray-900">Canvas Node Types & Capabilities</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <span className="font-bold text-emerald-700 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-emerald-600" /> Trigger Node
                  </span>
                  <p className="text-[11px] text-gray-600">Inbound message keyword match (e.g. <code>#order</code>, <code>support</code>), webhook event, or conversation start.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <span className="font-bold text-primary-700 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-primary-600" /> Send Message / Buttons
                  </span>
                  <p className="text-[11px] text-gray-600">Send WhatsApp interactive quick-reply buttons, media images, catalogs, or list menus.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <span className="font-bold text-purple-700 flex items-center gap-1.5">
                    <Brain className="w-3.5 h-3.5 text-purple-600" /> AI RAG Query Node
                  </span>
                  <p className="text-[11px] text-gray-600">Pass customer question to your Knowledge Base and output the generated answer variable.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <span className="font-bold text-indigo-700 flex items-center gap-1.5">
                    <Webhook className="w-3.5 h-3.5 text-indigo-600" /> External REST API Call
                  </span>
                  <p className="text-[11px] text-gray-600">Make HTTP GET/POST calls to external ERP/Shopify/CRM with dynamic JSON response mapping.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <span className="font-bold text-amber-700 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-amber-600" /> Condition Split
                  </span>
                  <p className="text-[11px] text-gray-600">Branch execution paths based on contact attributes, VIP tags, or business operating hours.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <span className="font-bold text-rose-700 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-rose-600" /> Assign to Agent
                  </span>
                  <p className="text-[11px] text-gray-600">Route conversation to specific department queue (Sales, Technical Support, Billing).</p>
                </div>
              </div>
            </Card>
          </section>

          {/* ========================================================================= */}
          {/* CHAPTER 6: BROADCAST CAMPAIGNS & TEMPLATES */}
          {/* ========================================================================= */}
          <section id="broadcast-campaigns" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                <Megaphone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapter 6: Campaigns & WhatsApp Templates</h2>
                <p className="text-xs text-gray-500">Send high-converting Meta approved HSM broadcast templates to targeted contact segments.</p>
              </div>
            </div>

            {/* Consent, STOP / START and opt-out handling */}
            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Contact Consent &amp; STOP / START Requests</h3>
                  <p className="text-xs text-gray-500">Message only people who agreed to hear from you, and stop when they ask.</p>
                </div>
                <Badge variant="warning" size="sm">Required by Meta</Badge>
              </div>

              <div className="space-y-3 text-xs text-gray-700 leading-relaxed">
                <p>
                  Every contact has a <strong>WhatsApp permission</strong> status: <strong>Opted in</strong>, <strong>Opted out</strong>, or no record yet. You can see it as a badge in the contact list and in the contact details panel.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1.5">
                    <p className="font-bold text-gray-900">When the status changes by itself</p>
                    <ul className="list-disc list-inside space-y-1 text-[11px] text-gray-600">
                      <li>A customer who writes to you first is marked <strong>Opted in</strong>, unless a status already exists.</li>
                      <li>A message that is exactly <code>STOP</code>, <code>STOP ALL</code>, <code>UNSUBSCRIBE</code>, <code>OPT OUT</code>, <code>OPTOUT</code>, <code>STOP PROMOTIONS</code> or <code>CANCEL SUBSCRIPTION</code> marks the contact <strong>Opted out</strong>. Tapping a button with one of these labels counts too.</li>
                      <li>Opting out also ends the contact's running flow, and the <code>STOP</code> message itself starts no flow. If they write again later, your bot can still answer them.</li>
                      <li>A message that is exactly <code>START</code>, <code>UNSTOP</code>, <code>SUBSCRIBE</code>, <code>OPT IN</code>, <code>OPTIN</code> or <code>RESUME</code> marks the contact <strong>Opted in</strong> again.</li>
                      <li>Capital letters, and a full stop or exclamation mark at the end, do not matter. A longer sentence that contains the word does not count.</li>
                    </ul>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1.5">
                    <p className="font-bold text-gray-900">How you record consent</p>
                    <ul className="list-disc list-inside space-y-1 text-[11px] text-gray-600">
                      <li>When adding a contact or importing a CSV, tick <em>"These contacts have agreed to receive WhatsApp messages from my business"</em> (single contact: <em>"This contact has agreed…"</em>). Only tick it if you hold that consent.</li>
                      <li>Open a contact and use <strong>Mark opted in</strong> or <strong>Mark opted out</strong> under <strong>WhatsApp permission</strong>.</li>
                      <li>An import never overrides someone who has opted out. Only the customer or an agent can change that.</li>
                    </ul>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                  <strong>In campaigns:</strong> contacts who opted out are skipped and shown as not sent (<em>"contact opted out of messages"</em>). Contacts with no recorded consent are still sent to, but the campaign details page shows a notice with how many recipients have no recorded consent, so you can check before you send. Meta can lower your quality rating or restrict your number if customers report your messages, so keep your own proof of consent.
                </div>
              </div>
            </Card>

            {/* 24-hour customer care window */}
            <Card className="p-6 bg-white border border-gray-200 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">The 24-Hour Customer Care Window</h3>
                  <p className="text-xs text-gray-500">WhatsApp rule: free replies only within 24 hours of the customer’s last message.</p>
                </div>
              </div>
              <ul className="space-y-1.5 text-xs text-gray-700 leading-relaxed list-disc list-inside">
                <li>Each WhatsApp conversation shows the time left in the window next to the contact. Every new message from the customer restarts the 24 hours.</li>
                <li>After 24 hours the inbox shows <strong>"24-Hour Customer Care Window Expired"</strong> and hides the message box. You can only send an <strong>approved template</strong> to re-engage the customer.</li>
                <li>The server enforces the same rule. Sending free text or media through the API after the window closes is refused with HTTP <code>422</code> and <code>code: "WINDOW_CLOSED"</code>.</li>
                <li>Template messages, and therefore campaigns, are not affected by the window.</li>
                <li>Telegram and Webchat have no such limit.</li>
              </ul>
            </Card>

            {/* Pausing, cancelling and retrying */}
            <Card className="p-6 bg-white border border-gray-200 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Pause, Cancel &amp; Retry a Campaign</h3>
                  <p className="text-xs text-gray-500">On the campaign details page. Owner or Admin only.</p>
                </div>
              </div>
              <ul className="space-y-1.5 text-xs text-gray-700 leading-relaxed list-disc list-inside">
                <li>Before you save, the form shows how many contacts the audience has, how many have no recorded consent, and how many opted out. Audiences of any size are sent in full.</li>
                <li>On WhatsApp, every drip step and the first message on every path of a campaign flow must be an approved template. A campaign that breaks this rule can be saved but not started.</li>
                <li>Every template value needs text or a contact field. Add a fallback, for example <code>{'{{name|there}}'}</code>, for contacts with an empty field; without one they are not messaged.</li>
                <li>Campaigns are sent in the background, so you can close the page after starting one.</li>
                <li><strong>Pause</strong> stops after the message being sent. <strong>Resume</strong> continues with the contacts still waiting.</li>
                <li><strong>Cancel Campaign</strong> ends it for good. Contacts still waiting are not messaged.</li>
                <li><strong>Retry Failed</strong> appears when a finished campaign has contacts who did not get the message. Contacts who opted out, or who may already have received it, are left out.</li>
                <li>If WhatsApp asks us to slow down, the message is tried again up to 5 times over about half an hour.</li>
                <li>A campaign pauses by itself when its channel is disconnected. Reconnect the channel, then resume.</li>
              </ul>
            </Card>

            {/* Template lifecycle */}
            <Card className="p-6 bg-white border border-gray-200 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Template Review, Status &amp; Deletion</h3>
                  <p className="text-xs text-gray-500">Write templates, send them for review and choose their values on the Templates page.</p>
                </div>
              </div>
              <ul className="space-y-1.5 text-xs text-gray-700 leading-relaxed list-disc list-inside">
                <li>A new template is a <strong>draft</strong> that saves by itself. It goes to Meta only when you press <strong>Send for review</strong>. Only <strong>approved</strong> templates can be sent.</li>
                <li>Under <strong>Values</strong>, choose once where <code>{'{{1}}'}</code>, <code>{'{{2}}'}</code> … come from: a contact field or fixed text. The page shows how many contacts have a value. A default is used for the others; the contacts themselves are not changed.</li>
                <li>Templates that are already approved have <strong>Set up values</strong>. It starts with the values of the last campaign that used the template, and needs no new review.</li>
                <li>When Meta approves, rejects, pauses or disables a template, you see a notice such as <em>"Template … is now approved"</em> and the list refreshes. This needs the <code>message_template_status_update</code> webhook field to be subscribed (Embedded Signup does it for you).</li>
                <li>Use the trash icon (<em>"Delete template"</em>) to remove a template. This deletes it in every language, and WhatsApp does not allow reusing that name for 30 days. Owner or Admin only.</li>
                <li>Status changes and deletions are written to your workspace audit log.</li>
              </ul>
            </Card>

            {/* Interactive WhatsApp Template Preview Simulator */}
            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Interactive WhatsApp HSM Template Simulator</h3>
                  <p className="text-xs text-gray-500">Preview dynamic parameter substitution in real-time.</p>
                </div>
                <Badge variant="success" size="sm">Meta Compliant</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* Simulator Inputs */}
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Parameter 1: Customer Name</label>
                    <input
                      type="text"
                      value={simCustomerName}
                      aria-label="Customer name"
                      onChange={(e) => setSimCustomerName(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Parameter 2: Order Number</label>
                    <input
                      type="text"
                      value={simOrderNumber}
                      aria-label="Order number"
                      onChange={(e) => setSimOrderNumber(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Parameter 3: Tracking URL</label>
                    <input
                      type="text"
                      value={simTrackingUrl}
                      aria-label="Tracking link"
                      onChange={(e) => setSimTrackingUrl(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>

                {/* Smartphone Preview Frame */}
                <div className="max-w-[280px] mx-auto w-full bg-slate-900 p-3 rounded-[32px] shadow-2xl border-4 border-slate-700">
                  <div className="bg-[#e5ddd5] rounded-[24px] p-3 text-gray-900 min-h-[260px] flex flex-col justify-between shadow-inner relative overflow-hidden">
                    <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm space-y-2 border border-gray-200 text-xs">
                      <p className="font-bold text-primary-700 text-[11px] uppercase tracking-wider">📦 Shipping Update</p>
                      <p className="text-[11px] leading-relaxed text-gray-800">
                        Hello <strong>{simCustomerName || 'Customer'}</strong>, your order <strong>#{simOrderNumber || '1234'}</strong> has been packed and dispatched!
                      </p>
                      <p className="text-[10px] text-gray-500">Track real-time courier status below.</p>
                      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[9px] text-gray-400">
                        <span>Omni Platform Verified</span>
                        <span>10:42 AM ✓✓</span>
                      </div>
                    </div>

                    {/* Quick Reply Button */}
                    <div className="mt-2 bg-white text-center py-2 rounded-xl text-primary-600 font-bold text-[11px] shadow-xs border border-gray-200">
                      Track Package 🚚
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* ========================================================================= */}
          {/* CHAPTER 7: DEALS CRM, CATALOG & ORDERS */}
          {/* ========================================================================= */}
          <section id="crm-deals-orders" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <KanbanSquare className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapter 7: Deals CRM, Catalog &amp; Orders</h2>
                <p className="text-xs text-gray-500">Kanban sales pipelines, 360° contact profiles, product SKU inventory, and order fulfillment.</p>
              </div>
            </div>

            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center">
                    <KanbanSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Visual Kanban Sales Pipeline</h3>
                    <p className="text-[11px] text-gray-500">Track high-value leads and convert conversations into revenue.</p>
                  </div>
                </div>
                <Badge variant="warning" size="sm">Revenue Driver</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <span className="font-bold text-gray-900 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-primary-600" /> 1. Contact to Deal
                  </span>
                  <p className="text-[11px] text-gray-600">Turn any WhatsApp, Telegram, or Webchat conversation into an active deal with 1 click directly from the inbox drawer.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <span className="font-bold text-gray-900 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-amber-600" /> 2. Stage Progression
                  </span>
                  <p className="text-[11px] text-gray-600">Drag and drop cards across pipeline stages: <em>Lead</em> &rarr; <em>Contacted</em> &rarr; <em>Proposal Sent</em> &rarr; <em>Negotiation</em> &rarr; <em>Won</em>.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                  <span className="font-bold text-gray-900 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> 3. Pipeline Forecasting
                  </span>
                  <p className="text-[11px] text-gray-600">Real-time aggregate stage sums, expected close dates, and probability-weighted revenue metrics.</p>
                </div>
              </div>

              {/* Product Catalog & Orders */}
              <div className="pt-2 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2 text-xs">
                  <h4 className="font-bold text-gray-900 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-primary-600" />
                    Product &amp; SKU Catalog
                  </h4>
                  <p className="text-gray-600 leading-relaxed text-[11px]">
                    Create rich product catalogs with SKU identifiers, stock quantities, high-resolution media images, and variant prices. Share products directly inside customer live chats.
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2 text-xs">
                  <h4 className="font-bold text-gray-900 flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
                    Orders &amp; Payment Tracking
                  </h4>
                  <p className="text-gray-600 leading-relaxed text-[11px]">
                    Generate customer orders, track fulfillment states (<em>Pending</em>, <em>Paid</em>, <em>Processing</em>, <em>Shipped</em>, <em>Completed</em>, <em>Cancelled</em>, <em>Refunded</em>) and change them yourself on the Orders page; a successful online payment marks the order <em>Paid</em>. Customers are not messaged when a status changes: send updates from the Inbox.
                  </p>
                </div>
              </div>
            </Card>
          </section>

          {/* ========================================================================= */}
          {/* CHAPTER 8: BILLING & QUOTAS */}
          {/* ========================================================================= */}
          <section id="billing-plans" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapter 8: Billing, Plans &amp; Resource Quotas</h2>
                <p className="text-xs text-gray-500">Subscription tiers, multi-gateway payments (Stripe/Razorpay), and sequential invoice receipts.</p>
              </div>
            </div>

            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2 text-xs">
                <h4 className="font-bold text-gray-900">Plans &amp; Pricing</h4>
                <p className="text-gray-600">
                  Plans (Free Sandbox, Starter Growth, Pro Scale and Enterprise Custom) and their limits for channels,
                  contacts, monthly messages and AI queries are listed under <strong>Settings → Usage &amp; Plans</strong>,
                  always with the current price. You are billed in the currency of your billing country:
                  <strong> ₹ INR</strong> in India (GST is added at checkout) and <strong>$ USD</strong> everywhere else.
                  Set your country under <strong>Settings → Usage &amp; Plans → Billing details</strong>; it is locked after your first payment.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2 text-xs">
                <h4 className="font-bold text-gray-900">Supported Payment Methods</h4>
                <ul className="list-disc list-inside text-gray-600 space-y-1">
                  <li><strong>India (₹ INR):</strong> Razorpay — UPI, netbanking and credit/debit cards.</li>
                  <li><strong>International ($ USD):</strong> Stripe Checkout — credit/debit cards and wallets.</li>
                  <li>The payment method is chosen automatically from your billing country.</li>
                </ul>
              </div>
            </Card>
          </section>

          {/* ========================================================================= */}
          {/* CHAPTER 9: ZERO-PII DATA PRIVACY SHIELD */}
          {/* ========================================================================= */}
          <section id="privacy-security" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapter 9: Data Privacy &amp; Security</h2>
                <p className="text-xs text-gray-500">Strict GDPR/CCPA multi-tenant isolation guaranteeing zero unauthorized data access.</p>
              </div>
            </div>

            <Card className="p-6 bg-slate-900 text-white border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">How Customer Data Is Kept Apart</h3>
                </div>
                <Badge variant="success" size="sm">Per-workspace isolation</Badge>
              </div>

              <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-3 text-xs text-slate-300 leading-relaxed">
                <p>
                  What the application does to protect your customers' data:
                </p>
                <ul className="space-y-1.5 list-disc list-inside text-slate-200">
                  <li><strong>No transcript access in the admin console:</strong> the platform administrators' console shows workspace metadata such as plan, usage counts and support tickets. It has no screen or API for reading conversation transcripts, message texts or contact records.</li>
                  <li><strong>Encrypted credentials:</strong> channel access tokens are stored encrypted (AES-256-GCM) and are only shown masked in the app.</li>
                  <li><strong>Row Level Tenant Isolation:</strong> Every database query enforces strict <code>tenant_id</code> isolation via JWT authentication claims.</li>
                  <li><strong>Meta Deletion &amp; Deauthorize Callbacks:</strong> when a person removes Omni Platform in their Facebook settings or asks Meta to delete their data, the platform disables the WhatsApp channels they connected and removes the stored Meta access token. Details are in the next card.</li>
                </ul>
              </div>
            </Card>

            {/* Meta data deletion and deauthorize callbacks */}
            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">When a Person Removes the App or Requests Data Deletion</h3>
                  <p className="text-[11px] text-gray-500">How Omni Platform answers Meta’s Deauthorize and Data Deletion callbacks.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 space-y-1.5">
                  <p className="font-bold text-gray-900">Deauthorize</p>
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    The person removes Omni Platform from their Facebook <em>Business Integrations</em>. Every WhatsApp channel they connected is set to <strong>disabled</strong> and its stored Meta access token is removed. They can reconnect any time by launching the signup again.
                  </p>
                </div>
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 space-y-1.5">
                  <p className="font-bold text-gray-900">Data Deletion Request</p>
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    The person asks Meta to delete the data an app holds about them. The same channels are disabled and the stored Meta user ID is removed as well. Meta receives a <strong>confirmation code</strong> and a status link.
                  </p>
                </div>
              </div>

              <ul className="space-y-1.5 text-xs text-gray-700 leading-relaxed list-disc list-inside">
                <li><strong>Check a request:</strong> open the public <Link to="/data-deletion" className="text-primary-600 underline">Data Deletion</Link> page and enter the confirmation code (it looks like <code>DEL-OMNI-</code> followed by letters and numbers). The page shows whether the request is completed and how many channels were disabled.</li>
                <li><strong>Customer conversations are not removed by these callbacks.</strong> They belong to your workspace, not to the Facebook user who connected the number. To export or erase one customer’s data, use the GDPR tool in <strong>Settings</strong> (it works by Contact ID), or contact support.</li>
                <li><strong>Audit trail:</strong> each affected workspace gets an audit-log entry (<code>meta.deauthorize</code> or <code>meta.data_deletion</code>) with the confirmation code.</li>
                <li><strong>Public pages:</strong> <Link to="/privacy" className="text-primary-600 underline">Privacy Policy</Link>, <Link to="/terms" className="text-primary-600 underline">Terms of Service</Link> and <Link to="/data-deletion" className="text-primary-600 underline">Data Deletion</Link> are available without signing in.</li>
              </ul>

              <div className="p-3.5 bg-slate-900 text-slate-200 rounded-2xl space-y-1.5 font-mono text-[11px]">
                <p className="text-slate-400 font-sans font-semibold text-xs">For platform administrators: URLs to enter in the Meta app (Settings &rarr; Basic)</p>
                <p>Deauthorize Callback URL: https://api.yourdomain.com/webhooks/meta/deauthorize</p>
                <p>Data Deletion Request URL: https://api.yourdomain.com/webhooks/meta/data-deletion</p>
                <p className="font-sans text-slate-400 text-[11px]">Both check Meta’s signature using <code>META_APP_SECRET</code>, and set <code>PUBLIC_APP_URL</code> so the status link points to your app.</p>
              </div>
            </Card>
          </section>

          {/* ========================================================================= */}
          {/* CHAPTER 10: DEVELOPER APIS & WEBHOOKS */}
          {/* ========================================================================= */}
          <section id="api-webhooks" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                <Code className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapter 10: Developer REST APIs &amp; Webhooks</h2>
                <p className="text-xs text-gray-500">Automate your external systems using our high-performance REST APIs and real-time outbound webhooks.</p>
              </div>
            </div>

            <Card className="p-6 bg-white border border-gray-200 space-y-4">
              {/* Language Selector */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="text-xs font-bold text-gray-900">Interactive API Request Snippet</span>
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                  {(['curl', 'javascript', 'python', 'php'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setCodeLanguage(lang)}
                      className={cn(
                        'px-2.5 py-1 text-xs font-semibold rounded-lg uppercase tracking-wider transition-colors',
                        codeLanguage === lang ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-900'
                      )}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Code Snippet Box */}
              <div className="relative rounded-2xl bg-slate-900 text-slate-200 p-4 font-mono text-xs overflow-x-auto shadow-inner">
                <button
                  onClick={() => {
                    const code =
                      codeLanguage === 'curl'
                        ? `curl -X POST https://api.omniplatform.io/api/messages/send \\
  -H "Authorization: Bearer omni_live_YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "channelId": "chan_987654",
    "recipient": "+14155552671",
    "type": "text",
    "content": "Hello! Your appointment is confirmed."
  }'`
                        : codeLanguage === 'javascript'
                        ? `import axios from 'axios';

const response = await axios.post('https://api.omniplatform.io/api/messages/send', {
  channelId: 'chan_987654',
  recipient: '+14155552671',
  type: 'text',
  content: 'Hello! Your appointment is confirmed.'
}, {
  headers: {
    'Authorization': 'Bearer omni_live_YOUR_API_KEY',
    'Content-Type': 'application/json'
  }
});
console.log(response.data);`
                        : codeLanguage === 'python'
                        ? `import requests

url = "https://api.omniplatform.io/api/messages/send"
headers = {
    "Authorization": "Bearer omni_live_YOUR_API_KEY",
    "Content-Type": "application/json"
}
payload = {
    "channelId": "chan_987654",
    "recipient": "+14155552671",
    "type": "text",
    "content": "Hello! Your appointment is confirmed."
}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`
                        : `<?php
$ch = curl_init('https://api.omniplatform.io/api/messages/send');
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer omni_live_YOUR_API_KEY',
    'Content-Type: application/json'
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
    'channelId' => 'chan_987654',
    'recipient' => '+14155552671',
    'type' => 'text',
    'content' => 'Hello! Your appointment is confirmed.'
]));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
curl_close($ch);
echo $response;`;
                    handleCopyCode('api-snippet', code);
                  }}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title="Copy code snippet"
                >
                  {copiedCodeId === 'api-snippet' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>

                <pre className="text-[11px] leading-relaxed">
                  {codeLanguage === 'curl' &&
`curl -X POST https://api.omniplatform.io/api/messages/send \\
  -H "Authorization: Bearer omni_live_YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "channelId": "chan_987654",
    "recipient": "+14155552671",
    "type": "text",
    "content": "Hello! Your appointment is confirmed."
  }'`}

                  {codeLanguage === 'javascript' &&
`import axios from 'axios';

const response = await axios.post('https://api.omniplatform.io/api/messages/send', {
  channelId: 'chan_987654',
  recipient: '+14155552671',
  type: 'text',
  content: 'Hello! Your appointment is confirmed.'
}, {
  headers: {
    'Authorization': 'Bearer omni_live_YOUR_API_KEY',
    'Content-Type': 'application/json'
  }
});
console.log(response.data);`}

                  {codeLanguage === 'python' &&
`import requests

url = "https://api.omniplatform.io/api/messages/send"
headers = {
    "Authorization": "Bearer omni_live_YOUR_API_KEY",
    "Content-Type": "application/json"
}
payload = {
    "channelId": "chan_987654",
    "recipient": "+14155552671",
    "type": "text",
    "content": "Hello! Your appointment is confirmed."
}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`}

                  {codeLanguage === 'php' &&
`<?php
$ch = curl_init('https://api.omniplatform.io/api/messages/send');
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer omni_live_YOUR_API_KEY',
    'Content-Type: application/json'
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
    'channelId' => 'chan_987654',
    'recipient' => '+14155552671',
    'type' => 'text',
    'content' => 'Hello! Your appointment is confirmed.'
]));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
curl_close($ch);
echo $response;`}
                </pre>
              </div>

              {/* Webhook HMAC Signature Security */}
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2 text-xs">
                <h4 className="font-bold text-gray-900 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-primary-600" />
                  Outbound Webhook HMAC-SHA256 Verification
                </h4>
                <p className="text-gray-600 leading-relaxed">
                  Every webhook event dispatched from Omni Platform includes the header <code>X-Omni-Signature</code>.
                  Compute <code>sha256_hmac(rawPayload, webhookSecret)</code> on your server to verify payload authenticity.
                </p>
              </div>
            </Card>
          </section>

          {/* ========================================================================= */}
          {/* CHAPTER 11: FAQ & TROUBLESHOOTING */}
          {/* ========================================================================= */}
          <section id="faq-troubleshooting" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Chapter 11: FAQ &amp; Troubleshooting Guide</h2>
                <p className="text-xs text-gray-500">Quick answers and solutions to the most common configuration questions.</p>
              </div>
            </div>

            <div className="space-y-3">
              {[
                {
                  id: 'faq-1',
                  question: 'Why are my WhatsApp messages showing "Failed" or not delivering?',
                  answer:
                    'WhatsApp Cloud API requires Meta approval for Business-Initiated messages outside the 24-hour customer window. Ensure: 1) You are sending an Approved HSM Template, 2) Your Permanent Access Token is valid, 3) Your Phone Number ID matches the registered Meta WABA ID, and 4) Your Meta payment method is active in Meta Business Manager.',
                },
                {
                  id: 'faq-2',
                  question: 'How do I increase my Meta WhatsApp Tier limit from 1K to 10K/100K messages per day?',
                  answer:
                    'Meta raises a number’s limit automatically as you send more to unique recipients while keeping a good quality rating (green). Meta decides the exact thresholds and may change them, so check the number’s current limit and quality rating in WhatsApp Manager. Only message people who agreed to hear from you; customer reports and blocks lower the rating.',
                },
                {
                  id: 'faq-3',
                  question: 'Can Platform SuperAdmins or Developers see my customer conversations?',
                  answer:
                    'The platform admin console is built to show workspace metadata only (workspace name, plan, usage counts and support tickets). It has no screen for reading your conversations or message text, and your workspace data is separated per workspace. Channel access tokens are stored encrypted. Operators who run the servers have technical access to the databases, so see the Privacy Policy for what is stored and how it is protected.',
                },
                {
                  id: 'faq-4',
                  question: 'How do I test billing and plan upgrades without real credit cards?',
                  answer:
                    'Production uses real Stripe or Razorpay checkout, so a paid upgrade needs a real payment method; there is no simulated payment in production. For testing, ask your administrator for a non-production environment with the billing sandbox turned on (BILLING_SANDBOX=true, refused in production), where checkouts are simulated and no card is charged.',
                },
                {
                  id: 'faq-5',
                  question: 'What happens when a customer asks a question not in my AI Knowledge Base?',
                  answer:
                    'If the AI RAG search score is below your configured confidence threshold (default 0.70), the AI will gracefully state it does not have the information and automatically transition the conversation to "Unassigned" for a human agent to answer.',
                },
                {
                  id: 'faq-6',
                  question: 'Are Internal Staff Notes visible to customers?',
                  answer:
                    'No. Internal Staff Notes (isInternalNote: true) are stored separately and rendered exclusively in the agent dashboard. They are never broadcasted via WebSockets to external users or dispatched over WhatsApp/Telegram.',
                },
                {
                  id: 'faq-7',
                  question: 'How do I download official PDF receipts and invoices for tax reporting?',
                  answer:
                    'Navigate to Settings & Scale > Invoices & Billing History. Click "View Receipt" next to any paid invoice to inspect line items, breakdown taxes, and click "Print / Download PDF" for your accounting ledger.',
                },
                {
                  id: 'faq-8',
                  question: 'Can I restrict which websites are allowed to embed my Live Webchat widget?',
                  answer:
                    'Yes. When configuring or editing your Webchat channel, enter your authorized domain origins (e.g., https://mycompany.com, https://store.mycompany.com) in the "Allowed Domains" field. The widget script will verify the requesting hostname and refuse to load on unauthorized third-party websites to protect your account and message quota.',
                },
                {
                  id: 'faq-9',
                  question: 'Connecting WhatsApp fails with "Meta refused the webhook subscription". What now?',
                  answer:
                    'No channel is created, because without that subscription Omni Platform would never receive your customers’ messages. Read the "Diagnosis" part of the message: it says whether the Meta token is valid, which app issued it, and which WhatsApp accounts it can use. Make sure you keep the WhatsApp Business Account selected in the Meta popup and that you use the Facebook account that manages that business. If the platform’s Meta app is still in Development mode, only people with a role on the app can connect. Send the full message to your platform administrator or support if it keeps happening. See "WhatsApp Connection Errors & What To Do" in Chapter 2.',
                },
                {
                  id: 'faq-10',
                  question: 'Why can I not type a reply to a WhatsApp customer?',
                  answer:
                    'WhatsApp only allows free-text and media replies within 24 hours of the customer’s last message. After that the inbox shows "24-Hour Customer Care Window Expired" and you can only send an approved template. When the customer writes again, the window reopens. Telegram and Webchat conversations have no such limit.',
                },
                {
                  id: 'faq-11',
                  question: 'A customer replied STOP. What happens?',
                  answer:
                    'The contact is marked "Opted out" automatically. Campaigns skip opted-out contacts and show them as not sent. If the customer later sends START, they are opted in again. Agents can also change a contact’s permission manually in the contact details panel under "WhatsApp permission". Send no promotional messages to someone who opted out.',
                },
                {
                  id: 'faq-12',
                  question: 'I connected WhatsApp, but customer messages do not show up in the inbox.',
                  answer:
                    'With Embedded Signup, launch the signup again with the same number to renew the webhook subscription; this keeps your contacts and conversations. With a manual setup, check that the Callback URL is https://<your API address>/webhooks/whatsapp, that the verify token matches what your administrator configured, and that the "messages" field is subscribed. A number can be connected in only one workspace at a time; if another workspace has it, connecting it here is refused with a message saying so.',
                },
                {
                  id: 'faq-13',
                  question: 'What happens to my data if I disconnect a WhatsApp channel?',
                  answer:
                    'The channel is kept with the status "Disconnected": its access token is removed and nothing can be sent or received through it, but its contacts, conversations and campaigns stay in your workspace. Reconnect with Meta using the same number to revive the channel and attach its history again. Your WhatsApp number and Business Account stay in your Meta account. To erase personal data, use the privacy tools in Settings.',
                },
              ].map((faq) => (
                <Card
                  key={faq.id}
                  className="p-4 bg-white border border-gray-200/80 hover:border-gray-300 transition-colors cursor-pointer"
                  onClick={() => toggleFaq(faq.id)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                      <HelpCircle className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                      {faq.question}
                    </h4>
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-gray-400 transition-transform duration-200 shrink-0',
                        expandedFaqs[faq.id] && 'rotate-180 text-primary-600'
                      )}
                    />
                  </div>
                  {expandedFaqs[faq.id] && (
                    <p className="text-xs text-gray-600 mt-2.5 pt-2.5 border-t border-gray-100 leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          </section>

          {/* Bottom Helpdesk CTA Banner */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-primary-600 via-indigo-600 to-purple-600 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <h3 className="text-lg font-bold">Still have questions or need custom integration help?</h3>
              <p className="text-xs text-primary-100 max-w-xl">
                Our support desk is staffed 24/7 with WhatsApp Cloud API specialists and AI automation architects.
              </p>
            </div>
            <Link to="/support" className="shrink-0">
              <Button variant="secondary" className="bg-white text-gray-900 hover:bg-gray-100 text-xs font-bold px-6 py-3 rounded-xl shadow-md">
                Contact Support Desk
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
