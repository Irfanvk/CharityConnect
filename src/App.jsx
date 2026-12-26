import { useEffect, lazy, Suspense, Component } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import ThemeApplier from '@/components/branding/ThemeApplier'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import MemberRequests from './pages/MemberRequests';
import AdminRequests from './pages/AdminRequests';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { APP_PATHS } from '@/config/appPaths';
import { SESSION_EXPIRED_TOAST_KEY } from '@/config/constants';
import { BackendHealthBanner } from '@/components/BackendHealthBanner';
import { OfflineBanner } from '@/components/OfflineBanner';
import InstallAppDialog from '@/components/InstallAppDialog';
import { NotificationsProvider } from '@/context/NotificationContext';
import { LaunchSplash } from '@/components/LaunchSplash';
import ReceiptVerify from '@/pages/ReceiptVerify';
import CardCheck from '@/pages/CardCheck';
import { LanguageProvider } from '@/lib/appLanguage';

const LandingPage = lazy(() => import('./pages/Landing'));

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-800">Something went wrong</h1>
          <p className="text-slate-500 max-w-md">
            This page could not be shown. Go back to the Dashboard and try again. If it keeps happening, tell the admins which page it was.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700"
              onClick={() => window.location.assign('/dashboard')}
            >
              Go to Dashboard
            </button>
            <button
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const { Pages, PUBLIC_PAGES, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;
const PUBLIC_ROUTE_PATHS = new Set(
  Object.keys(PUBLIC_PAGES || {}).map((path) => `/${String(path).toLowerCase()}`)
);

const ADMIN_PAGES = new Set(['AuditLogs', 'Settings', 'AdminRequests', 'FundUtilization', 'Banners', 'SignInLocations', 'AppVersions']);
// Executives (view and follow up, no approving) may open these too.
const STAFF_PAGES = new Set(['Members', 'Reports', 'Unfinished', 'AdminArea', 'Review', 'MemberOutreach']);
const SUPERADMIN_PAGES = new Set(['SuperadminPanel', 'Import', 'SystemHealth']);

const canAccessPage = (pageKey, role) => {
  if (SUPERADMIN_PAGES.has(pageKey)) {
    return role === 'superadmin';
  }
  if (ADMIN_PAGES.has(pageKey)) {
    return role === 'admin' || role === 'superadmin';
  }
  if (STAFF_PAGES.has(pageKey)) {
    return role === 'admin' || role === 'superadmin' || role === 'executive';
  }
  return true;
};

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const normalizePathname = (pathname = '') => String(pathname || '').split('?')[0].split('#')[0].toLowerCase();
const isLoginPath = (pathname = '') => normalizePathname(pathname) === APP_PATHS.LOGIN;
const isRootPath = (pathname = '') => normalizePathname(pathname) === '/';
const isPublicPath = (pathname = '') => PUBLIC_ROUTE_PATHS.has(normalizePathname(pathname)) || isRootPath(pathname);
const buildLoginRedirectPath = (location) => {
  const returnTo = `${location.pathname}${location.search}${location.hash}`;
  return `${APP_PATHS.LOGIN}?returnTo=${encodeURIComponent(returnTo)}`;
};

const SessionExpiredToastBridge = () => {
  const location = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoginPath(location.pathname)) {
      return;
    }

    const shouldShowToast = sessionStorage.getItem(SESSION_EXPIRED_TOAST_KEY) === '1';
    if (!shouldShowToast) {
      return;
    }

    sessionStorage.removeItem(SESSION_EXPIRED_TOAST_KEY);
    toast({
      title: 'Session expired',
      description: 'Please sign in again to continue.',
      variant: 'destructive',
    });
  }, [location.pathname, toast]);

  return null;
};

const AuthenticatedApp = () => {
  const { user: authUser, isLoadingAuth, isLoadingPublicSettings, isAuthenticated, authError, checkAppState } = useAuth();
  const location = useLocation();
  // A receipt's public link (/r/<token>) opens for everyone, signed in or not.
  const receiptMatch = /^\/r\/([A-Za-z0-9-]+)\/?$/.exec(location.pathname);
  // A member card's QR link (/c/<token>) opens for everyone too.
  const cardMatch = /^\/c\/([A-Za-z0-9-]+)\/?$/.exec(location.pathname);
  const isOnLoginPage = isLoginPath(location.pathname);
  const isOnPublicPage = isPublicPath(location.pathname);
  const returnToParam = new URLSearchParams(location.search).get('returnTo');
  const loginRedirectPath = buildLoginRedirectPath(location);

  if (receiptMatch) {
    return <ReceiptVerify token={receiptMatch[1]} />;
  }

  if (cardMatch) {
    return <CardCheck token={cardMatch[1]} />;
  }

  if (isAuthenticated && isOnPublicPage && !isRootPath(location.pathname)) {
    const target = returnToParam && !isPublicPath(returnToParam) ? returnToParam : APP_PATHS.HOME;
    return <Navigate to={target} replace />;
  }

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'backend_unreachable') {
      return (
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <div className="w-full max-w-lg">
            <Alert variant="destructive">
              <AlertTitle>Backend Unreachable</AlertTitle>
              <AlertDescription>
                {authError.message}
              </AlertDescription>
            </Alert>
            <div className="mt-4 flex justify-end">
              <Button onClick={checkAppState}>Retry</Button>
            </div>
          </div>
        </div>
      );
    } else if (authError.type === 'auth_required') {
      if (!isAuthenticated && !isOnPublicPage) {
        return <Navigate to={loginRedirectPath} replace />;
      }
      return null;
    }
  }

  if (!isAuthenticated && !isOnPublicPage) {
    return <Navigate to={loginRedirectPath} replace />;
  }

  // Render the main app
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        // The page path, not location.key: a page that clears its own ?pay=1 / ?donate= / ?compose=1
        // link must not be rebuilt (that closed the window it had just opened).
        key={location.pathname.toLowerCase()}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
        style={{ willChange: 'opacity, transform' }}
      >
    <Routes>
      {/* Public routes - no authentication required */}
      {PUBLIC_PAGES && Object.entries(PUBLIC_PAGES).flatMap(([path, Page]) => {
        const canonical = `/${path}`;
        const lower = `/${path.toLowerCase()}`;
        const routes = [
          <Route key={canonical} path={canonical} element={<Page />} />,
        ];

        if (lower !== canonical) {
          routes.push(
            <Route key={lower} path={lower} element={<Page />} />
          );
        }

        return routes;
      })}
      
      {/* Landing page - public root route */}
      <Route path="/" element={
        isAuthenticated ? (
          <Navigate to={APP_PATHS.HOME} replace />
        ) : (
          <Suspense fallback={
            <div className="fixed inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
            </div>
          }>
            <LandingPage />
          </Suspense>
        )
      } />

      {/* Protected routes - authentication required */}
      <Route path="/dashboard" element={
        <LayoutWrapper currentPageName={mainPageKey}>
          <MainPage />
        </LayoutWrapper>
      } />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            canAccessPage(path, authUser?.role) ? (
              <LayoutWrapper currentPageName={path}>
                <Page />
              </LayoutWrapper>
            ) : (
              <Navigate to={APP_PATHS.HOME} replace />
            )
          }
        />
      ))}

      <Route
        path="/requests"
        element={
          <LayoutWrapper currentPageName={'Requests'}>
            <MemberRequests />
          </LayoutWrapper>
        }
      />

      <Route
        path="/admin/requests"
        element={
          canAccessPage('AdminRequests', authUser?.role) ? (
            <LayoutWrapper currentPageName={'AdminRequests'}>
              <AdminRequests />
            </LayoutWrapper>
          ) : (
            <Navigate to={APP_PATHS.HOME} replace />
          )
        }
      />

      <Route path="*" element={<PageNotFound />} />
    </Routes>
      </motion.div>
    </AnimatePresence>
  );
};


function App() {

  return (
    <AppErrorBoundary>
      <LanguageProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <ThemeApplier />
          <NotificationsProvider>
            <Router
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <BackendHealthBanner />
              <OfflineBanner />
              <SessionExpiredToastBridge />
              <NavigationTracker />
              <LaunchSplash />
              <AuthenticatedApp />
              <InstallAppDialog />
            </Router>
          </NotificationsProvider>
          <Toaster />
        </QueryClientProvider>
      </AuthProvider>
      </LanguageProvider>
    </AppErrorBoundary>
  )
}

export default App
