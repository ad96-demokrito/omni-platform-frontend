import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  AlertOctagon,
  CheckCircle2,
  Ban,
} from 'lucide-react';
import { PublicLegalLayout } from '../components/layout/PublicLegalLayout';
import { LEGAL_CONTACT, LEGAL_LAST_UPDATED } from '../lib/legal';

export const TermsPage: React.FC = () => {
  return (
    <PublicLegalLayout
      title="Terms of Service"
      subtitle="The binding terms and conditions governing the use of Omni Platform, WhatsApp Business Cloud API integrations, automated Flow Builder graphs, and broadcast services."
      lastUpdated={LEGAL_LAST_UPDATED}
      badge="Service Terms & Acceptable Use"
    >
      {/* Quick Summary Highlights */}
      <div className="bg-slate-50 rounded-xl p-5 border border-slate-200/80 space-y-3">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-primary-600" />
          Key Terms & WhatsApp Policy Overview
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              <strong>Opt-In Permission Required:</strong> You must have the opt-in permission and notices required by WhatsApp policy and applicable law before messaging a person.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              <strong>Meta Policy Compliance:</strong> All messaging must comply with the then-current WhatsApp Business Terms, WhatsApp Business Messaging Policy and other applicable Meta policies.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              <strong>Zero Spam Tolerance:</strong> Sending unsolicited spam or prohibited content may result in a campaign being paused, a channel being disconnected or an account being suspended.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              <strong>Customer Data Rights:</strong> As between you and Omni Platform, you retain the rights you hold in your contact lists and business data, subject to the rights of third parties and the limited licence described in section 7.
            </span>
          </div>
        </div>
      </div>

      {/* Table of Contents */}
      <div className="border-y border-slate-100 py-4">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Table of Contents</h4>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-primary-600">
          <li><a href="#1-agreement" className="hover:underline">1. Agreement to Terms</a></li>
          <li><a href="#2-description-of-service" className="hover:underline">2. Description of Service</a></li>
          <li><a href="#3-account-security" className="hover:underline">3. Account Registration & Tenant Security</a></li>
          <li><a href="#4-whatsapp-compliance" className="hover:underline">4. WhatsApp Business Messaging Policy Compliance</a></li>
          <li><a href="#5-acceptable-use" className="hover:underline">5. Acceptable Use Policy & Prohibited Conduct</a></li>
          <li><a href="#6-meta-cloud-api" className="hover:underline">6. Meta Platforms & Third-Party Dependencies</a></li>
          <li><a href="#7-data-ownership" className="hover:underline">7. Data Ownership & Intellectual Property</a></li>
          <li><a href="#8-fees-billing" className="hover:underline">8. Fees, Subscriptions & Meta Messaging Charges</a></li>
          <li><a href="#9-sla-disclaimer" className="hover:underline">9. Disclaimers & Warranties</a></li>
          <li><a href="#10-limitation-liability" className="hover:underline">10. Limitation of Liability & Indemnification</a></li>
          <li><a href="#11-termination" className="hover:underline">11. Suspension & Termination</a></li>
          <li><a href="#12-governing-law" className="hover:underline">12. Governing Law & Contact</a></li>
        </ol>
      </div>

      {/* Section 1 */}
      <section id="1-agreement" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">1</span>
          Agreement to Terms
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          These Terms of Service ("Terms") constitute a legally binding agreement between you ("Customer", "Client", or "You") and Omni Platform ("we", "us", or "our") concerning your access to and use of the Omni Platform website, software application, APIs, and communication services.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          By registering for an account, accessing the application, or utilizing any automated messaging or API services, you agree to be bound by these Terms. Our <Link to="/privacy" className="text-primary-600 hover:underline font-semibold">Privacy Policy</Link> explains how we handle personal data. If you do not agree with these Terms, you may not use the platform.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          If you accept these Terms on behalf of a business, you represent that you are authorized to bind that business, and "you" includes that business. The data processing roles of the parties are described in the Privacy Policy and, where applicable, any separate data processing agreement.
        </p>
      </section>

      {/* Section 2 */}
      <section id="2-description-of-service" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">2</span>
          Description of Service
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Omni Platform provides a multi-tenant cloud software suite providing the following. Features may vary by plan and may change over time:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-600 pl-2">
          <li><strong>WhatsApp Business Platform Integration:</strong> Connecting WABA accounts, managing approved message templates, and handling Meta webhooks.</li>
          <li><strong>No-Code Visual Flow Builder:</strong> Designing stateful multi-step conversational bot graphs, handling interactive template buttons, and conditional routing.</li>
          <li><strong>Broadcast & Campaign Automation:</strong> Segmenting contacts using tags (e.g. <code>followup</code>, <code>vip</code>), dispatching automated broadcast campaigns, and scheduling drip sequences.</li>
          <li><strong>AI-Assisted Features:</strong> Where included in your plan, AI Copilot reply suggestions and knowledge-base answers. Their inputs may be processed by third-party AI providers as described in the Privacy Policy.</li>
          <li><strong>Unified Team Inbox & CRM:</strong> Centralized real-time conversation management, agent assignment, and pipeline deal tracking.</li>
        </ul>
      </section>

      {/* Section 3 */}
      <section id="3-account-security" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">3</span>
          Account Registration & Tenant Security
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          You agree to provide accurate, current, and complete information during registration and to maintain the security of your account credentials. You must be eligible to use the service and authorized to act for your business. You are responsible for the activities of your authorized users and for managing their roles and access, including promptly removing access for anyone who leaves or no longer needs it. You are responsible for all activities that occur under your tenant account and must promptly notify Omni Platform of any suspected unauthorized access or compromise of your account or Meta API credentials.
        </p>
      </section>

      {/* Section 4 */}
      <section id="4-whatsapp-compliance" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">4</span>
          WhatsApp Business Messaging Policy Compliance
        </h2>
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200/80 space-y-2">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-xs uppercase tracking-wider">
            <AlertOctagon className="w-4 h-4 text-amber-600 shrink-0" />
            Mandatory Compliance Requirement for Meta & WhatsApp
          </div>
          <p className="text-xs text-amber-900 leading-relaxed">
            As an Omni Platform user integrating with the WhatsApp Business Platform, you must comply with the then-current <strong>WhatsApp Business Terms</strong>, <strong>WhatsApp Business Solution Terms</strong>, <strong>WhatsApp Business Messaging Policy</strong>, technical documentation and other applicable Meta and WhatsApp policies.
          </p>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Specifically, you agree that:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-600 pl-2">
          <li><strong>Valid Opt-In:</strong> You are responsible for having the recipient's contact information, opt-in permission, notices and other permissions required by WhatsApp policy and applicable law before contacting a person, and for keeping evidence of that permission where appropriate.</li>
          <li><strong>Opt-Out Mechanism:</strong> You must promptly honor requests to block, discontinue or opt out of communications, whether received on or off WhatsApp (for example "STOP", "UNSUBSCRIBE" or an opt-out button), maintain suppression records, and not re-message or re-import opted-out contacts.</li>
          <li><strong>Templates & 24-Hour Customer Service Window:</strong> You may initiate WhatsApp Business Platform conversations only using approved Message Templates, and must use each template only for its approved purpose. You may reply without a template during the 24-hour customer service window opened and reset by a user's message. Outside that window, only approved Message Templates may be used. Meta may review, approve, pause or reject templates and may restrict access to its services.</li>
          <li><strong>Human Escalation:</strong> When you use automated responses, you must provide an appropriate, working path for people to reach a human or other support promptly, as WhatsApp policy requires.</li>
          <li><strong>Prohibited & Restricted Industries:</strong> Meta prohibits some categories of goods and services outright and permits others only under conditions such as country, age or licensing. You must comply with the WhatsApp Business Messaging Policy's restrictions as in force from time to time and with applicable law. Omni Platform may also apply its own stricter service restrictions, which are separate from Meta's rules.</li>
          <li><strong>Applicable Law:</strong> You must comply with applicable age, location, licensing, privacy, consumer-protection and marketing requirements, and keep your business profile and support information accurate.</li>
        </ul>
      </section>

      {/* Section 5 */}
      <section id="5-acceptable-use" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">5</span>
          Acceptable Use Policy & Prohibited Conduct
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          You may not use Omni Platform for any unlawful, fraudulent, deceptive, or harmful purposes. You shall not:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2">
            <Ban className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>Send unsolicited spam broadcasts or mass cold-outreach messaging.</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2">
            <Ban className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>Harass, threaten, defraud, or impersonate any individual or entity.</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2">
            <Ban className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>Attempt to reverse engineer, decompile, or breach multi-tenant security boundaries.</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2">
            <Ban className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>Transmit malware, viruses, or malicious payloads through automated flows.</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2">
            <Ban className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>Message people using purchased or scraped lists, or without the permission WhatsApp policy and law require.</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2">
            <Ban className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>Evade opt-outs, blocks, quality limits, rate limits or Meta/WhatsApp enforcement.</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2">
            <Ban className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>Access another customer's data, or share one customer's chat information with another.</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2">
            <Ban className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>Infringe intellectual property, privacy or other rights, or unlawfully collect or transfer personal data.</span>
          </div>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Omni Platform may investigate suspected violations and, where reasonably necessary to protect users, customers, the service or legal compliance, limit functionality, pause campaigns, disconnect an integration or suspend an account.
        </p>
      </section>

      {/* Section 6 */}
      <section id="6-meta-cloud-api" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">6</span>
          Meta Platforms & Third-Party Dependencies
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Omni Platform depends on third-party APIs provided by Meta Platforms, Inc. (WhatsApp Cloud API) and, where you enable it, Telegram. Those third parties may change, suspend or discontinue their products, APIs, policies, pricing or availability, and your use of them may be subject to separate terms and privacy notices. We do not control Meta's approval, enforcement, account status, template decisions or delivery systems and do not guarantee that a third-party service will remain available or unchanged. You acknowledge that we are not responsible for:
        </p>
        <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-slate-600 pl-2">
          <li>Downtime, rate limits, or service disruptions caused by Meta or Telegram infrastructure.</li>
          <li>Rejection or revocation of WhatsApp Message Templates by Meta review systems.</li>
          <li>Meta policy enforcement actions, WABA phone number tier restrictions, or account bans resulting from your messaging practices.</li>
        </ul>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          <strong>Meta connection (Embedded Signup):</strong> You may connect supported Meta business assets through Meta's authorization process, including Embedded Signup where available. You represent that you are authorized to connect the selected assets and grant the requested permissions. Our access is limited to the assets and permissions authorized and supported for the integration, and we do not ask for your Meta account password. You may revoke or disconnect an integration using Meta's controls or the controls available in Omni Platform. Revocation or disconnection may stop or limit related features and does not itself delete your WhatsApp Business Account or other assets from Meta's systems. Omni Platform is not Meta and does not imply any Meta endorsement, certification or sponsorship.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          <strong>Client data and Meta Platform Data:</strong> Where we process Meta Platform Data on your behalf as a Tech Provider, we process it only for your permitted service purpose and in accordance with applicable Meta terms and policies, and we keep your data separate from that of our other customers.
        </p>
      </section>

      {/* Section 7 */}
      <section id="7-data-ownership" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">7</span>
          Data Ownership & Intellectual Property
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          <strong>Your Data:</strong> As between you and Omni Platform, you retain the rights you hold in your customer contact lists, uploaded spreadsheets, flow designs, and message contents ("Customer Data"). You are responsible for having the rights, notices, permissions and lawful basis needed to provide Customer Data to us and to instruct its processing. You grant Omni Platform a limited, non-exclusive licence to host, store, transmit, display and otherwise process Customer Data only to provide, secure, support and maintain the service, to follow your documented instructions, and as otherwise permitted by these Terms and law. We do not claim ownership of personal data about your contacts merely because it is stored in your workspace, and third-party materials (including Meta and WhatsApp materials) remain subject to their owners' rights and terms.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          <strong>Our IP:</strong> Omni Platform and its underlying software, algorithms, flow execution engines, APIs, and documentation remain the exclusive property of Omni Platform and its licensors.
        </p>
      </section>

      {/* Section 8 */}
      <section id="8-fees-billing" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">8</span>
          Fees, Subscriptions & Meta Messaging Charges
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Clients are responsible for all subscription fees associated with their Omni Platform plan, together with any applicable taxes, at the prices and billing terms presented for that plan.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          WhatsApp Business Platform fees are determined by Meta's then-current pricing rules, including the applicable message category, recipient market, delivery and any other pricing conditions Meta publishes. Meta's pricing model and rates may change. Clients remain responsible for Meta charges billed to them by Meta for their WhatsApp Business Account, and for any WhatsApp usage charges that their Omni Platform plan or order expressly makes payable to us.
        </p>
      </section>

      {/* Section 9 */}
      <section id="9-sla-disclaimer" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">9</span>
          Disclaimers & Warranties
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          THE PLATFORM IS PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. OMNI PLATFORM DISCLAIMS ALL WARRANTIES, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED OR ERROR-FREE. THIS DOES NOT EXCLUDE ANY WARRANTY OR RIGHT THAT CANNOT BE EXCLUDED UNDER APPLICABLE LAW.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Meta approval, business verification, template approval, message delivery, account tier, phone number registration and continued access are controlled by Meta and are not guaranteed by Omni Platform. You are responsible for reviewing and monitoring your automation and flow configurations, for selecting recipients, and for the content of your campaigns and their legal compliance. We do not offer a guaranteed uptime commitment unless one is expressly agreed in writing, and we may perform planned or emergency maintenance.
        </p>
      </section>

      {/* Section 10 */}
      <section id="10-limitation-liability" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">10</span>
          Limitation of Liability & Indemnification
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT SHALL OMNI PLATFORM BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR LOSS OF PROFITS, REVENUE, OR DATA. NOTHING IN THESE TERMS EXCLUDES OR LIMITS LIABILITY THAT CANNOT BE EXCLUDED OR LIMITED UNDER APPLICABLE LAW.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          You agree to defend, indemnify, and hold harmless Omni Platform and its officers from and against any claims, damages, liabilities, and expenses arising out of your violation of these Terms or the WhatsApp Business Messaging Policy.
        </p>
      </section>

      {/* Section 11 */}
      <section id="11-termination" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">11</span>
          Suspension & Termination
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          We may pause campaigns, disconnect a channel, suspend or terminate your account if we reasonably believe that your usage violates these Terms or Meta's WhatsApp policies, sends unsolicited spam, is unlawful, threatens platform integrity or security, or is required by law or by Meta. Where practical and appropriate we will give notice and a chance to resolve the issue first, but we may act immediately where necessary to prevent harm or to comply with law. Suspension or termination may stop active campaigns, scheduled messages and automations, and may disconnect connected integrations.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          When your account ends, your access to the service may be disabled. You may request deletion of data held by Omni Platform through the process described on our <Link to="/data-deletion" className="text-primary-600 hover:underline">Data Deletion Instructions</Link> page. Deletion is subject to verification of identity and authority, applicable law, contractual obligations and permitted retention requirements. Disconnecting an integration, closing an Omni Platform account, and deleting a WhatsApp Business Account in Meta are separate actions.
        </p>
      </section>

      {/* Section 12 */}
      <section id="12-governing-law" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">12</span>
          Governing Law & Contact
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          These Terms shall be governed by and construed in accordance with applicable laws without regard to conflict of law principles.
        </p>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 text-slate-700">
          <p><strong>Omni Platform Legal & Compliance Office</strong></p>
          <p>Email: <a href={`mailto:${LEGAL_CONTACT.legalEmail}`} className="text-primary-600 hover:underline">{LEGAL_CONTACT.legalEmail}</a></p>
          <p>Support & Inquiries: <a href={`mailto:${LEGAL_CONTACT.supportEmail}`} className="text-primary-600 hover:underline">{LEGAL_CONTACT.supportEmail}</a></p>
        </div>
      </section>
    </PublicLegalLayout>
  );
};
