import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Lock,
  Database,
  Users,
  MessageSquare,
  Server,
  Trash2,
  CheckCircle2,
  FileCheck,
} from 'lucide-react';
import { PublicLegalLayout } from '../components/layout/PublicLegalLayout';
import { LEGAL_CONTACT, LEGAL_LAST_UPDATED } from '../lib/legal';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <PublicLegalLayout
      title="Privacy Policy"
      subtitle="Detailed privacy disclosures regarding how Omni Platform collects, processes, protects, and stores user data, WhatsApp Business API communications, and contact information."
      lastUpdated={LEGAL_LAST_UPDATED}
      badge="Privacy Policy"
    >
      {/* Quick Summary Highlights */}
      <div className="bg-slate-50 rounded-xl p-5 border border-slate-200/80 space-y-3">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <FileCheck className="w-4 h-4 text-primary-600" />
          Key Privacy Principles at a Glance
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              <strong>Meta / WhatsApp Integration:</strong> We provide tools that let Clients connect their WhatsApp Business Accounts and manage inbound conversations and permitted business-initiated messages. Clients are responsible for the notices, permissions and opt-ins their messaging requires, for using approved templates where required, and for honoring opt-outs.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              <strong>No Sale of Personal Data:</strong> We do not sell personal data for monetary consideration. We share information only as described in this Privacy Policy, including with service providers that help us operate the platform, connected third-party services selected by Clients, and where required or permitted by law.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              <strong>Multi-Tenant Separation:</strong> Each Client's data is kept logically separate by tenant, and channel credentials are encrypted at rest. Connections use HTTPS (TLS).
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              <strong>Privacy & Deletion Requests:</strong> You may submit a privacy or deletion request using the instructions on our Data Deletion page or by contacting us. Requests are handled according to applicable law, our role for the relevant data, the Client's instructions where applicable, and lawful retention requirements.
            </span>
          </div>
        </div>
      </div>

      {/* Table of Contents */}
      <div className="border-y border-slate-100 py-4">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Table of Contents</h4>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-primary-600">
          <li><a href="#1-introduction" className="hover:underline">1. Introduction & Scope</a></li>
          <li><a href="#2-information-we-collect" className="hover:underline">2. Information We Collect</a></li>
          <li><a href="#3-whatsapp-cloud-api" className="hover:underline">3. Meta & WhatsApp Cloud API Data Handling</a></li>
          <li><a href="#4-how-we-use-information" className="hover:underline">4. How We Use Information</a></li>
          <li><a href="#5-subprocessors" className="hover:underline">5. Service Providers & Third-Party Platforms</a></li>
          <li><a href="#6-security-isolation" className="hover:underline">6. Security & Multi-Tenant Isolation</a></li>
          <li><a href="#7-retention-deletion" className="hover:underline">7. Data Retention & Deletion Schedules</a></li>
          <li><a href="#8-privacy-rights" className="hover:underline">8. Your Privacy Rights</a></li>
          <li><a href="#9-data-deletion-requests" className="hover:underline">9. User Data Deletion Instructions</a></li>
          <li><a href="#10-contact-dpo" className="hover:underline">10. Contact Information & Privacy Requests</a></li>
        </ol>
      </div>

      {/* Section 1 */}
      <section id="1-introduction" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">1</span>
          Introduction & Scope
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Omni Platform ("we", "us", "our", or "the Platform") operates a multi-tenant omnichannel communication software service that empowers businesses ("Clients", "Tenants", or "Customers") to connect their communication channels—including the WhatsApp Business Platform via Meta Cloud API, Telegram, and others—to manage customer conversations, build visual automation flow graphs, manage CRM deals, and broadcast campaigns.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          This Privacy Policy describes how Omni Platform collects, uses, stores, and protects personal data when you access or use our platform, APIs, web applications, or when your end-users interact with our communication services. By creating an account or integrating your WhatsApp Business Account (WABA), you acknowledge that you have been given this Privacy Policy. Your contractual commitments to us are set out in our Terms of Service.
        </p>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-600 leading-relaxed">
          <h4 className="text-xs font-bold text-slate-900 mb-1">Our role and the Client's role</h4>
          <p>
            When a business uses Omni Platform to manage its contacts, conversations and campaigns, that business generally decides why and how the relevant customer data is used. In those circumstances the business acts as the data controller (or equivalent role), and Omni Platform processes the data on the business's behalf to provide the service and follow its documented instructions. Omni Platform may act as a separate controller for information it uses to administer accounts, provide support, manage billing, protect the platform, prevent fraud, comply with law and operate its own business. The applicable role depends on the data and the processing activity. Clients are responsible for their own privacy notices, lawful basis and opt-ins, and for responding to their contacts' privacy requests where they are the controller.
          </p>
        </div>
      </section>

      {/* Section 2 */}
      <section id="2-information-we-collect" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">2</span>
          Information We Collect
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          We collect information in three categories to deliver and maintain our communication services:
        </p>

        <div className="space-y-3 pl-2">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <h4 className="text-xs font-bold text-slate-900 mb-1 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-primary-600" />
              A. Client Account Information
            </h4>
            <p className="text-xs text-slate-600">
              When a business creates an Omni Platform account, we collect: business/tenant name, administrator name, work email address, hashed passwords, billing identifiers, and role-based access configurations. Paid plans are paid through third-party payment gateways (currently Razorpay or Stripe, depending on currency), which process payment details on their own systems; we keep billing and invoice records.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <h4 className="text-xs font-bold text-slate-900 mb-1 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-emerald-600" />
              B. Channel Credentials & Integration Metadata
            </h4>
            <p className="text-xs text-slate-600">
              When a Client connects a messaging channel (e.g., via Meta Embedded Signup or token configuration), we store: Meta WhatsApp Business Account ID (WABA ID) and name, Phone Number ID, the display phone number, verified business name, quality rating and messaging-limit tier that Meta returns, the Meta access token, the WhatsApp registration PIN, the ID of the Facebook user who authorized the connection (where Meta provides it), and channel status flags. Channel credentials, including the access token, are encrypted at rest using AES-256-GCM. Where a Client configures a channel manually, we store the credentials the Client supplies. The exact information depends on the permissions granted and the integration flow used. We never ask for your Facebook or Meta password.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <h4 className="text-xs font-bold text-slate-900 mb-1 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
              C. Contact Data & Message Transmissions
            </h4>
            <p className="text-xs text-slate-600">
              To route conversations, automate workflows, and send authorized broadcasts, we process: recipient phone numbers, contact names, email addresses, contact tags (e.g. segmentation tags like <code>followup</code>, <code>lead</code>, <code>vip</code>), message content (text, button payload clicks, interactive replies), delivery status receipts (sent, delivered, read, failed), each contact's opt-in status (opted in, opted out or unknown), webchat visitor details such as name and email where the Client's widget collects them, uploaded media and attachments, and flow builder execution states.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <h4 className="text-xs font-bold text-slate-900 mb-1 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-primary-600" />
              D. Technical & Security Data
            </h4>
            <p className="text-xs text-slate-600">
              To operate and secure the platform we record IP addresses, browser user-agent information, request logs and audit logs of account and compliance actions.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3 */}
      <section id="3-whatsapp-cloud-api" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">3</span>
          Meta & WhatsApp Cloud API Data Handling
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          As a Tech Provider integrating with Meta Platforms, Inc., Omni Platform operates under the <strong>Meta Platform Terms</strong> and requires Clients to comply with the <strong>WhatsApp Business Messaging Policy</strong>:
        </p>

        <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-600 pl-2">
          <li>
            <strong>Embedded Signup & Connected Accounts:</strong> A Client administrator connects WhatsApp through Meta's authorization flow, authorizes the requested permissions and selects the business assets to connect. We receive and process the identifiers, business and WhatsApp account metadata, permissions and access credentials needed to provide the integration. The Client can revoke the integration through Meta's controls. Revoking access stops or limits future access but does not by itself mean that all previously stored data has been erased, and it does not delete the Client's WhatsApp Business Account in Meta. Meta's own processing is governed by Meta's terms and privacy disclosures.
          </li>
          <li>
            <strong>Consent & Opt-in:</strong> Clients are responsible for obtaining and documenting the opt-in permission and notices required by WhatsApp policy and applicable law before messaging a person, and for honoring opt-out requests. Omni Platform records an opt-in status for each contact and does not send campaign messages to contacts marked as opted out.
          </li>
          <li>
            <strong>Template Approval & 24-Hour Window:</strong> Businesses may initiate conversations using approved Meta WhatsApp Message Templates. Free-form replies are allowed within the 24-hour customer service window opened and reset by each customer message; outside that window only approved templates may be sent.
          </li>
          <li>
            <strong>Automation & Escalation:</strong> Clients that use automated responses are responsible for providing a prompt, clear and direct way for people to reach a human or other support, as required by WhatsApp policy.
          </li>
          <li>
            <strong>Webhook Payload Processing:</strong> Inbound WhatsApp messages, interactive button selections, and delivery status updates received from Meta webhooks are processed and stored in the Client's tenant workspace.
          </li>
          <li>
            <strong>Policy Compliance:</strong> Clients must comply with the WhatsApp Business Messaging Policy, WhatsApp Business Terms, applicable Meta policies and applicable law. Omni Platform may impose additional service restrictions and may suspend or restrict integrations or campaigns where required to protect users, comply with law or enforce our Terms.
          </li>
        </ul>
      </section>

      {/* Section 4 */}
      <section id="4-how-we-use-information" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">4</span>
          How We Use Information
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          We use collected data for the following purposes:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <h5 className="font-bold text-slate-800 mb-1">Delivering Messaging Services</h5>
            <p>Sending and receiving customer messages across WhatsApp, Telegram, and other configured channels.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <h5 className="font-bold text-slate-800 mb-1">Flow Automation</h5>
            <p>Executing visual Flow Builder logic graphs, routing user responses, triggering buttons, and setting contact tags.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <h5 className="font-bold text-slate-800 mb-1">Campaign Orchestration</h5>
            <p>Dispatching authorized broadcast messages, managing drip sequences, and tracking delivery analytics.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <h5 className="font-bold text-slate-800 mb-1">Platform Security & Audit</h5>
            <p>Preventing unauthorized access, enforcing tenant separation, monitoring error rates, and maintaining audit logs.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <h5 className="font-bold text-slate-800 mb-1">AI-Assisted Features</h5>
            <p>Where a Client uses AI Copilot or knowledge-base features, conversation text and knowledge content may be sent to an AI provider (Anthropic or OpenAI, depending on configuration) to generate reply suggestions and answers.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
            <h5 className="font-bold text-slate-800 mb-1">Accounts, Support & Compliance</h5>
            <p>Creating and administering accounts, providing support, handling billing, preventing abuse and fraud, and complying with legal obligations and lawful requests.</p>
          </div>
        </div>
      </section>

      {/* Section 5 */}
      <section id="5-subprocessors" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">5</span>
          Service Providers, Third-Party Platforms & Data Sharing
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          We use infrastructure and service providers to operate the platform, and Clients may connect third-party messaging platforms. Each plays a different role, and personal data may be processed or accessed in countries other than your own. Where applicable law requires safeguards for such transfers, we apply them. For details of specific providers, locations and safeguards, contact us using the details in section 10.
        </p>

        <div className="overflow-x-auto">
          <table className="min-w-full text-xs text-left border border-slate-200 rounded-lg overflow-hidden">
            <thead className="bg-slate-100 text-slate-700 font-bold">
              <tr>
                <th className="p-2.5 border-b border-slate-200">Provider / platform</th>
                <th className="p-2.5 border-b border-slate-200">Role</th>
                <th className="p-2.5 border-b border-slate-200">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              <tr>
                <td className="p-2.5 font-semibold text-slate-900">Meta / WhatsApp</td>
                <td className="p-2.5">Connected third-party platform; its role is governed by the applicable Meta and WhatsApp terms</td>
                <td className="p-2.5">WhatsApp Business Platform (Cloud API) and Graph API messaging and account connection</td>
              </tr>
              <tr>
                <td className="p-2.5 font-semibold text-slate-900">Database hosting providers (PostgreSQL, MongoDB)</td>
                <td className="p-2.5">Infrastructure / service provider</td>
                <td className="p-2.5">Storage of tenant, contact and message records</td>
              </tr>
              <tr>
                <td className="p-2.5 font-semibold text-slate-900">Object storage and search index providers</td>
                <td className="p-2.5">Infrastructure / service provider</td>
                <td className="p-2.5">Storage of uploaded media and contact search</td>
              </tr>
              <tr>
                <td className="p-2.5 font-semibold text-slate-900">Email delivery provider (SMTP)</td>
                <td className="p-2.5">Service provider</td>
                <td className="p-2.5">Account, password-reset and invoice emails</td>
              </tr>
              <tr>
                <td className="p-2.5 font-semibold text-slate-900">Razorpay / Stripe</td>
                <td className="p-2.5">Payment gateways, used for paid plans</td>
                <td className="p-2.5">Processing subscription payments</td>
              </tr>
              <tr>
                <td className="p-2.5 font-semibold text-slate-900">Anthropic / OpenAI</td>
                <td className="p-2.5">AI service providers, used only where AI features are used</td>
                <td className="p-2.5">Generating AI Copilot suggestions and knowledge-base answers</td>
              </tr>
              <tr>
                <td className="p-2.5 font-semibold text-slate-900">Cache and queue hosting provider</td>
                <td className="p-2.5">Infrastructure / service provider</td>
                <td className="p-2.5">Delayed campaign scheduling, rate-limiting and queue processing</td>
              </tr>
              <tr>
                <td className="p-2.5 font-semibold text-slate-900">Telegram</td>
                <td className="p-2.5">Connected third-party platform (only where a Client enables it)</td>
                <td className="p-2.5">Telegram messaging channel routing</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 6 */}
      <section id="6-security-isolation" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">6</span>
          Security & Multi-Tenant Isolation
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          We implement technical and organizational security measures designed to protect data against unauthorized access, destruction, loss, or alteration. No system can be guaranteed to be completely secure. We assess and handle suspected security incidents under our incident-response procedures and applicable legal and contractual notification requirements. To report a suspected security issue, contact us using the details in section 10.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/60">
            <Lock className="w-4 h-4 text-emerald-600 mb-1.5" />
            <h5 className="font-bold text-slate-900 mb-1">AES-256 Encryption</h5>
            <p>Stored channel credentials, including Meta access tokens, are encrypted at rest using AES-256-GCM.</p>
          </div>
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/60">
            <Server className="w-4 h-4 text-primary-600 mb-1.5" />
            <h5 className="font-bold text-slate-900 mb-1">Multi-Tenant Scoping</h5>
            <p>Workspace data is organized by tenant and our application is designed to scope access to the tenant that owns it, to help prevent one Client's data from being exposed to another.</p>
          </div>
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/60">
            <Shield className="w-4 h-4 text-indigo-600 mb-1.5" />
            <h5 className="font-bold text-slate-900 mb-1">Encrypted in Transit</h5>
            <p>Client connections, webhooks from Meta, and outbound API calls are designed to use HTTPS (TLS) encryption.</p>
          </div>
        </div>
      </section>

      {/* Section 7 */}
      <section id="7-retention-deletion" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">7</span>
          Data Retention & Deletion Schedules
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          We retain each category of personal data for the period reasonably necessary for the purpose for which it is processed, including providing the service, meeting contractual requirements, maintaining security, resolving disputes and complying with applicable law. Retention periods differ by data category and may be affected by Client configuration, legal obligations, security needs and backup cycles. When data is no longer required, we delete it or otherwise handle it in accordance with applicable law and our retention procedures.
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-600 pl-2">
          <li><strong>Active accounts:</strong> Account and workspace data is kept while the Client's account is active.</li>
          <li><strong>Meta authorization:</strong> When a Meta integration is revoked or a Meta data deletion request is received, we disable the affected channels and replace their stored credentials, as described on our Data Deletion page.</li>
          <li><strong>Contact records:</strong> A workspace owner can erase an individual contact's data from within the app (Settings, where the data-privacy tools are included in the workspace's plan).</li>
          <li><strong>Closed accounts and deletion requests:</strong> Account closure and individual deletion requests are different events and are handled according to their scope. Some records (for example billing, fraud-prevention, security or legal records) and backup copies may be retained for a limited period where permitted or required by law.</li>
        </ul>
      </section>

      {/* Section 8 */}
      <section id="8-privacy-rights" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">8</span>
          Your Privacy Rights
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Depending on your location, the applicable privacy law and whether Omni Platform acts as a controller or processor for the relevant information, you may have rights to request access, correction, deletion, restriction or portability of personal data, to object to certain processing, to withdraw consent where processing relies on consent, and to lodge a complaint with a competent supervisory authority. These rights are subject to applicable legal conditions and exceptions.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600">
          <div className="p-2.5 bg-slate-50 rounded-lg"><strong>Access:</strong> Request a copy of personal data held about you.</div>
          <div className="p-2.5 bg-slate-50 rounded-lg"><strong>Correction:</strong> Request correction of inaccurate or incomplete records.</div>
          <div className="p-2.5 bg-slate-50 rounded-lg"><strong>Deletion:</strong> Request deletion of personal data, where the law provides for it.</div>
          <div className="p-2.5 bg-slate-50 rounded-lg"><strong>Restriction & Objection:</strong> Request that we restrict processing, or object to certain processing, where the law provides for it.</div>
          <div className="p-2.5 bg-slate-50 rounded-lg"><strong>Portability:</strong> Where applicable, receive your data in a structured, commonly used, machine-readable format.</div>
          <div className="p-2.5 bg-slate-50 rounded-lg"><strong>Withdraw Consent / Opt Out:</strong> Withdraw consent where processing relies on it, and opt out of marketing messages at any time.</div>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          If your information is held in a Client's workspace (for example, you are a customer who has messaged a business), the business is generally responsible for that data and your request may need to be directed to it. Where Omni Platform processes the data on the business's behalf, we will assist the business in handling your request in accordance with our obligations and applicable law. Where Omni Platform is the controller, we respond to you directly. We do not sell personal data for monetary consideration.
        </p>
      </section>

      {/* Section 9 */}
      <section id="9-data-deletion-requests" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">9</span>
          Meta User Data Deletion Instructions
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Users whose information was received through an integrated Meta app or WhatsApp Business integration can revoke the app's access and may request deletion of information we received from Meta. We review and handle requests in accordance with applicable law, our role in relation to the relevant data, the Client's instructions where applicable, and lawful retention requirements. Revoking a Meta integration is not the same as deleting a WhatsApp Business Account in Meta or deleting all data held in a Client's workspace. Our Data Deletion page explains each option and displays the status of a request where our request system records one.
        </p>
        <div className="p-4 rounded-xl bg-primary-50/70 border border-primary-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-primary-900 flex items-center gap-1.5">
              <Trash2 className="w-4 h-4 text-primary-700" />
              Meta User Data Deletion
            </h4>
            <p className="text-xs text-primary-700">
              See how to remove the app from your Meta account and check the status of a deletion request.
            </p>
          </div>
          <Link
            to="/data-deletion"
            className="px-4 py-2 bg-primary-600 text-white rounded-lg text-xs font-semibold hover:bg-primary-700 transition-colors shrink-0 shadow-xs"
          >
            Access Data Deletion Instructions →
          </Link>
        </div>
      </section>

      {/* Section 10 */}
      <section id="10-contact-dpo" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-primary-50 text-primary-600 flex items-center justify-center text-xs font-mono font-bold">10</span>
          Contact Information & Privacy Requests
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          For privacy questions or requests, or to report a suspected security issue, contact our Privacy Team. We will acknowledge and handle requests in accordance with applicable legal requirements and the role we have in relation to the relevant data.
        </p>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 text-slate-700">
          <p><strong>Omni Platform Privacy & Compliance Team</strong></p>
          <p>Privacy Contact: <a href={`mailto:${LEGAL_CONTACT.privacyEmail}`} className="text-primary-600 hover:underline">{LEGAL_CONTACT.privacyEmail}</a></p>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          We may update this Privacy Policy from time to time. The &ldquo;last updated&rdquo; date at the top of this page shows when it last changed.
        </p>
      </section>
    </PublicLegalLayout>
  );
};
