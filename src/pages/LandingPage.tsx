import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCheck,
  GitBranch,
  Lock,
  Mail,
  Megaphone,
  MessageSquare,
  PlugZap,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { LEGAL_CONTACT } from '../lib/legal';

const FEATURES = [
  {
    icon: MessageSquare,
    title: 'Shared team inbox',
    body: 'Answer WhatsApp, Telegram and website chat from one place, with assignment, hand-off and a live view of the 24-hour WhatsApp reply window.',
  },
  {
    icon: Megaphone,
    title: 'Templates and campaigns',
    body: 'Create WhatsApp templates, send them for Meta approval and run broadcasts with delivery and read tracking. People who opt out are never messaged.',
  },
  {
    icon: GitBranch,
    title: 'Visual automation flows',
    body: 'Build automated replies and follow-ups on a drag-and-drop canvas, and hand the chat to a person whenever a customer needs one.',
  },
  {
    icon: Users,
    title: 'Contacts and deals',
    body: 'Keep contacts, tags, consent status and sales deals next to the conversation so every agent sees the full picture.',
  },
];

const STEPS = [
  {
    title: 'Create your workspace',
    body: 'Sign up with your work email. Your data stays separated from every other business on the platform.',
  },
  {
    title: 'Connect WhatsApp with Meta',
    body: 'Sign in with Facebook through Meta Embedded Signup and pick the WhatsApp Business account and number to connect.',
  },
  {
    title: 'Start talking to customers',
    body: 'Reply from the shared inbox, send approved templates and let flows handle the routine questions.',
  },
];

const TRUST_POINTS = [
  { icon: Lock, text: 'Access tokens are stored encrypted' },
  { icon: ShieldCheck, text: 'Official Meta WhatsApp Business Platform integration' },
  { icon: PlugZap, text: 'Disconnect anytime; removing the app from Facebook deletes the token' },
];

const FOOTER_LINKS = [
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms of Service' },
  { to: '/data-deletion', label: 'Data Deletion' },
  { to: '/docs', label: 'Documentation' },
];

const PRIMARY_BUTTON =
  'inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-600 shadow-lg shadow-primary-600/25 hover:from-primary-500 hover:to-indigo-500 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 transition-colors';

const SECONDARY_BUTTON =
  'inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-100 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 transition-colors';

/** A static illustration of the inbox, built from plain markup so it needs no screenshot asset. */
const InboxPreview: React.FC = () => (
  <div
    aria-hidden="true"
    className="relative w-full max-w-md mx-auto rounded-2xl bg-white shadow-2xl shadow-black/40 ring-1 ring-white/10 overflow-hidden"
  >
    <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-gray-50">
      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-500 text-white text-xs font-bold flex items-center justify-center">
        AS
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-900 leading-tight">Aarav Sharma</p>
        <p className="text-[11px] text-gray-500">WhatsApp · replies open for 23h 12m</p>
      </div>
      <span className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
        Open
      </span>
    </div>

    <div className="px-4 py-5 space-y-3 bg-slate-50 text-[13px]">
      <div className="max-w-[78%] rounded-2xl rounded-tl-sm bg-white border border-gray-200 px-3.5 py-2 text-gray-800 shadow-xs">
        Hi, is my order out for delivery today?
      </div>
      <div className="max-w-[78%] ml-auto rounded-2xl rounded-tr-sm bg-primary-600 px-3.5 py-2 text-white shadow-xs">
        Hi Aarav! Yes, it ships this afternoon. I will send the tracking link in a moment.
        <span className="flex justify-end items-center gap-1 mt-1 text-[10px] text-primary-100">
          10:42 <CheckCheck className="w-3 h-3" />
        </span>
      </div>
      <div className="max-w-[78%] rounded-2xl rounded-tl-sm bg-white border border-gray-200 px-3.5 py-2 text-gray-800 shadow-xs">
        Perfect, thank you!
      </div>
    </div>

    <div className="flex items-center gap-2 px-4 py-3 border-t border-gray-100 bg-white">
      <div className="flex-1 h-9 rounded-xl bg-gray-100 px-3 flex items-center text-xs text-gray-400">Type a reply…</div>
      <div className="h-9 px-3 rounded-xl bg-gray-100 text-xs font-semibold text-gray-500 flex items-center">
        Template
      </div>
    </div>
  </div>
);

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="absolute -top-24 right-1/4 w-96 h-96 bg-primary-600/25 rounded-full blur-3xl" aria-hidden="true" />
        <div className="absolute bottom-0 -left-20 w-96 h-96 bg-indigo-600/25 rounded-full blur-3xl" aria-hidden="true" />

        <header className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <Link to="/welcome" className="flex items-center gap-3 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary-300 rounded-lg">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-600 text-white font-bold text-lg flex items-center justify-center shadow-lg shadow-primary-600/30">
              Ω
            </span>
            <span className="font-bold tracking-tight hidden sm:inline">Demokrito omni-platform</span>
          </Link>
          <nav aria-label="Account" className="flex items-center gap-2">
            <Link
              to="/docs"
              className="hidden sm:inline-flex px-3.5 py-2 text-sm font-semibold text-slate-300 rounded-lg hover:text-white hover:bg-white/10 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary-300"
            >
              Docs
            </Link>
            <Link
              to="/login"
              className="px-3.5 py-2 text-sm font-semibold text-slate-100 rounded-lg hover:bg-white/10 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary-300"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className="px-4 py-2 text-sm font-semibold text-slate-900 bg-white rounded-lg hover:bg-slate-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary-300"
            >
              Create account
            </Link>
          </nav>
        </header>

        <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-20 lg:pb-28 grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-300 text-xs font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Omnichannel messaging for businesses
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1]">
              One inbox for every customer conversation
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              Connect your own WhatsApp Business account, answer customers as a team, automate common replies and run
              campaigns, all with the permission of the people you message.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link to="/signup" className={PRIMARY_BUTTON}>
                Get started free <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link to="/docs" className={SECONDARY_BUTTON}>
                <BookOpen className="w-4 h-4" aria-hidden="true" /> Read the docs
              </Link>
            </div>
            <ul className="mt-8 space-y-2">
              {TRUST_POINTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 text-sm text-slate-300">
                  <Icon className="w-4 h-4 text-primary-400 shrink-0" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <InboxPreview />
        </main>
      </div>

      {/* Features */}
      <section aria-labelledby="features-heading" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="max-w-2xl">
          <h2 id="features-heading" className="text-2xl sm:text-3xl font-bold tracking-tight">
            Everything your team needs to talk to customers
          </h2>
          <p className="mt-3 text-gray-600 leading-relaxed">
            Built for support, sales and operations teams that live in WhatsApp.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="p-6 rounded-2xl border border-gray-200 bg-white hover:border-primary-200 hover:shadow-lg hover:shadow-primary-600/5 transition-all"
            >
              <span className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold text-gray-900">{title}</h3>
              <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-heading" className="bg-gray-50 border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <h2 id="how-heading" className="text-2xl sm:text-3xl font-bold tracking-tight">
            Up and running in three steps
          </h2>
          <ol className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {STEPS.map((step, index) => (
              <li key={step.title} className="p-6 rounded-2xl bg-white border border-gray-200">
                <span className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-600 to-indigo-600 text-white text-sm font-bold flex items-center justify-center">
                  {index + 1}
                </span>
                <h3 className="mt-4 font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm text-gray-600 max-w-3xl leading-relaxed">
            We use the access token Meta issues only to send and receive messages and to manage message templates for the
            account you connect. You can disconnect at any time, and removing the app from your Facebook settings deletes
            the stored token automatically. See the{' '}
            <Link to="/data-deletion" className="text-primary-700 underline hover:text-primary-800">
              data deletion instructions
            </Link>{' '}
            and our{' '}
            <Link to="/privacy" className="text-primary-700 underline hover:text-primary-800">
              privacy policy
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Call to action */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-6 sm:px-12 py-12 sm:py-14 text-center">
          <div className="absolute -top-16 left-1/3 w-72 h-72 bg-primary-600/25 rounded-full blur-3xl" aria-hidden="true" />
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Ready to bring your conversations together?</h2>
            <p className="mt-3 text-slate-300 max-w-xl mx-auto">Create a free workspace and connect your WhatsApp number in minutes.</p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/signup" className={PRIMARY_BUTTON}>
                Create your account <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link to="/login" className={SECONDARY_BUTTON}>
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row md:items-center justify-between gap-5 text-sm text-gray-600">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primary-600 to-indigo-600 text-white text-sm font-bold flex items-center justify-center">
              Ω
            </span>
            <span className="font-semibold text-gray-900">Demokrito omni-platform</span>
          </div>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <Link key={link.to} to={link.to} className="hover:text-gray-900 hover:underline">
                {link.label}
              </Link>
            ))}
          </nav>
          <a href={`mailto:${LEGAL_CONTACT.supportEmail}`} className="inline-flex items-center gap-1.5 hover:text-gray-900 hover:underline">
            <Mail className="w-4 h-4" aria-hidden="true" />
            {LEGAL_CONTACT.supportEmail}
          </a>
        </div>
      </footer>
    </div>
  );
};
