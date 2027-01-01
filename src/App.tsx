import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { NotificationProvider } from './context/NotificationContext';
import { DialogProvider } from './context/DialogContext';
import { AppLayout } from './components/layout/AppLayout';
import { PageLoader } from './components/common/PageLoader';
import { Spinner } from './components/common/Tabs';
import { lazyPage } from './lib/lazy-page';

// Each page's code is downloaded when it is first opened.
const LoginPage = lazyPage(() => import('./pages/LoginPage'), 'LoginPage');
const SignupPage = lazyPage(() => import('./pages/SignupPage'), 'SignupPage');
const ForgotPasswordPage = lazyPage(() => import('./pages/ForgotPasswordPage'), 'ForgotPasswordPage');
const ResetPasswordPage = lazyPage(() => import('./pages/ResetPasswordPage'), 'ResetPasswordPage');
const DashboardPage = lazyPage(() => import('./pages/DashboardPage'), 'DashboardPage');
const InboxPage = lazyPage(() => import('./pages/InboxPage'), 'InboxPage');
const ChannelsPage = lazyPage(() => import('./pages/ChannelsPage'), 'ChannelsPage');
const FlowsPage = lazyPage(() => import('./pages/FlowsPage'), 'FlowsPage');
const FlowEditorPage = lazyPage(() => import('./pages/FlowEditorPage'), 'FlowEditorPage');
const ContactsPage = lazyPage(() => import('./pages/ContactsPage'), 'ContactsPage');
const CampaignsPage = lazyPage(() => import('./pages/CampaignsPage'), 'CampaignsPage');
const CampaignDetailsPage = lazyPage(() => import('./pages/CampaignDetailsPage'), 'CampaignDetailsPage');
const NewCampaignPage = lazyPage(() => import('./pages/NewCampaignPage'), 'NewCampaignPage');
const TemplatesPage = lazyPage(() => import('./pages/TemplatesPage'), 'TemplatesPage');
const TemplateDraftPage = lazyPage(() => import('./pages/TemplateDraftPage'), 'TemplateDraftPage');
const TemplateSetupPage = lazyPage(() => import('./pages/TemplateSetupPage'), 'TemplateSetupPage');
const DealsPage = lazyPage(() => import('./pages/DealsPage'), 'DealsPage');
const ProductsPage = lazyPage(() => import('./pages/ProductsPage'), 'ProductsPage');
const OrdersPage = lazyPage(() => import('./pages/OrdersPage'), 'OrdersPage');
const SearchPage = lazyPage(() => import('./pages/SearchPage'), 'SearchPage');
const KnowledgeBasePage = lazyPage(() => import('./pages/KnowledgeBasePage'), 'KnowledgeBasePage');
const AnalyticsPage = lazyPage(() => import('./pages/AnalyticsPage'), 'AnalyticsPage');
const SettingsPage = lazyPage(() => import('./pages/SettingsPage'), 'SettingsPage');
const SupportTicketsPage = lazyPage(() => import('./pages/SupportTicketsPage'), 'SupportTicketsPage');
const DocumentationPage = lazyPage(() => import('./pages/DocumentationPage'), 'DocumentationPage');
const PrivacyPolicyPage = lazyPage(() => import('./pages/PrivacyPolicyPage'), 'PrivacyPolicyPage');
const TermsPage = lazyPage(() => import('./pages/TermsPage'), 'TermsPage');
const DataDeletionPage = lazyPage(() => import('./pages/DataDeletionPage'), 'DataDeletionPage');
const LandingPage = lazyPage(() => import('./pages/LandingPage'), 'LandingPage');
const WebchatStandalonePage = lazyPage(() => import('./pages/WebchatStandalonePage'), 'WebchatStandalonePage');

// Protected Route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Logged-out visitors land on the public product page, which links to sign in and sign up.
    return <Navigate to="/welcome" replace />;
  }

  return <>{children}</>;
};

// Public Route wrapper (redirects to dashboard if already logged in)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

function AppRoutes() {
  const { pathname } = useLocation();
  return (
    <PageLoader pageKey={pathname}>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicRoute>
              <SignupPage />
            </PublicRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicRoute>
              <ForgotPasswordPage />
            </PublicRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <PublicRoute>
              <ResetPasswordPage />
            </PublicRoute>
          }
        />

        {/* Public Legal & Compliance Routes (Unauthenticated for Meta App Review & Direct Manual Access) */}
        <Route
          path="/welcome"
          element={
            <PublicRoute>
              <LandingPage />
            </PublicRoute>
          }
        />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/terms-of-service" element={<TermsPage />} />
        <Route path="/data-deletion" element={<DataDeletionPage />} />
        <Route path="/data-deletion-instructions" element={<DataDeletionPage />} />
        <Route path="/docs" element={<DocumentationPage />} />
        <Route path="/documentation" element={<DocumentationPage />} />
        <Route path="/guide" element={<DocumentationPage />} />
        <Route path="/manual" element={<DocumentationPage />} />

        {/* Public Live Webchat Standalone Route */}
        <Route path="/chat/:widgetKey" element={<WebchatStandalonePage />} />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="inbox" element={<InboxPage />} />
          <Route path="channels" element={<ChannelsPage />} />
          <Route path="flows" element={<FlowsPage />} />
          <Route path="flows/:id" element={<FlowEditorPage />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="campaigns" element={<CampaignsPage />} />
          <Route path="campaigns/new" element={<NewCampaignPage />} />
          <Route path="campaigns/:id" element={<CampaignDetailsPage />} />
          <Route path="templates" element={<TemplatesPage />} />
          <Route path="templates/setup" element={<TemplateSetupPage />} />
          <Route path="templates/drafts/:id" element={<TemplateDraftPage />} />
          <Route path="deals" element={<DealsPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="knowledge-bases" element={<KnowledgeBasePage />} />
          <Route path="docs" element={<DocumentationPage />} />
          <Route path="documentation" element={<DocumentationPage />} />
          <Route path="guide" element={<DocumentationPage />} />
          <Route path="manual" element={<DocumentationPage />} />
          <Route path="support" element={<SupportTicketsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="search" element={<SearchPage />} />
        </Route>

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PageLoader>
  );
}

function App() {
  return (
    // Without transitions a page that is still downloading shows its spinner; with them the old page would stay.
    <BrowserRouter useTransitions={false}>
      <AuthProvider>
        <ToastProvider>
          <NotificationProvider>
            <DialogProvider>
              <AppRoutes />
            </DialogProvider>
        </NotificationProvider>
      </ToastProvider>
    </AuthProvider>
  </BrowserRouter>
  );
}

export default App;
