// @ts-nocheck
import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { charityClient } from "@/api/charityClient";
import { useT } from "@/lib/appLanguage";
import { useAuth } from "@/lib/AuthContext";
import { usePublicSettings } from "@/lib/usePublicSettings";
import { APP_IMAGES, PAGE_PATHS, ROUTE_KEYS } from "@/config/appPaths";
import { pagesConfig } from "@/pages.config";
import {
  LayoutDashboard,
  Users,
  Receipt,
  Heart,
  Users2,
  Bell,
  Menu,
  LogOut,
  ChevronDown,
  User,
  Settings,
  Shield,
  MessageSquare,
  FileText,
  Landmark,
  MapPinned,
  HandHeart,
  Camera
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import NotificationManager from "@/components/NotificationManager";
import UserAvatar from "@/components/UserAvatar";
import NotificationGate, { NotificationsOffBar } from "@/components/NotificationGate";
import ActivationWelcome from "@/components/ActivationWelcome";
import LocationGate from "@/components/LocationGate";
import DobGate from "@/components/DobGate";
import CorsWarningBanner from "@/components/CorsWarningBanner";
import PWAInstallButton from "@/components/PWAInstallButton";
import { PWAUpdatePrompt } from "@/components/PWAUpdatePrompt";
import FirstRunChoices from "@/components/FirstRunChoices";
import GlobalSearch from "@/components/GlobalSearch";
import { Search as SearchIcon } from "lucide-react";
import { PasskeyOffer, SuperadminPasskeyNudge } from "@/components/PasskeySettings";
import { firstRunDone } from "@/lib/textSize";
import BottomNav from "@/components/mobile/BottomNav";
import BackButton from "@/components/mobile/BackButton";
import { motion, AnimatePresence } from "framer-motion";
import { useNotifications } from "@/context/NotificationContext";
import { dismissWayfinding, recordWayfindingVisit, shouldShowWayfinding, WAYFINDING_STATE_EVENT } from "@/lib/wayfinding";
import MemberWatermark from "@/components/MemberWatermark";
import AnnouncementBanner from "@/components/branding/AnnouncementBanner";
import MaintenanceBanner from "@/components/branding/MaintenanceBanner";
import ThemeDecoration from "@/components/branding/ThemeDecoration";
import { useOrgBrand, usePreviewTheme } from "@/lib/branding";

// Header titles for pages whose key is not readable as it is.
const PAGE_TITLES = { SignInLocations: "Sign-in locations", AppVersions: "App versions", WhatsNew: "What's new" };

export default function Layout({ children, currentPageName }) {
  const { user: authUser, isAuthenticated, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [firstRunClosed, setFirstRunClosed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [logoLoadError, setLogoLoadError] = useState(false);
  const [showWayfinding, setShowWayfinding] = useState(false);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const sidebarNavRef = useRef(null);
  const currentUser = authUser;
  const orgBrand = useOrgBrand();
  const previewTheme = usePreviewTheme();
  const activeThemeId = previewTheme || orgBrand.theme;
  const currentUserId = currentUser?.id ?? null;
  const currentUserRole = currentUser?.role ?? null;
  const wayfindingUserKey = currentUser?.id || currentUser?.email || null;
  const { unreadCount } = useNotifications();
  const language = useT();

  // App language: the account's choice wins on sign-in; a change is saved to the account.
  useEffect(() => {
    if (!currentUserId || !language.setSaveToAccount) return;
    language.setSaveToAccount((code) => charityClient.auth.setLanguage(code).catch(() => {}));
    const saved = currentUser?.preferred_language;
    if (saved && saved !== language.lang) language.setLangQuietly(saved);
    else if (!saved && language.lang !== "en") charityClient.auth.setLanguage(language.lang).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  const loadPendingRequestsCount = useCallback(async () => {
    try {
      if (!currentUserId) {
        setPendingRequestsCount(0);
        return;
      }

      const isAdminUser = currentUserRole === 'admin' || currentUserRole === 'superadmin';
      if (isAdminUser) {
        const [requestsPage, passwordResets, pendingChallans, pendingBulk] = await Promise.all([
          charityClient.requests.adminList({ status: 'pending', skip: 0, limit: 1 }),
          charityClient.admin.listPasswordResetRequests({ status: 'pending' }).catch(() => []),
          charityClient.challans.listPaginated({ status: 'pending', submitted: true, skip: 0, limit: 1 }).catch(() => ({ total: 0 })),
          charityClient.bulkOperations.listPending().catch(() => ({ pending: 0 })),
        ]);
        const total =
          Number(requestsPage?.total || 0) +
          (Array.isArray(passwordResets) ? passwordResets.length : 0) +
          Number(pendingChallans?.total || 0) +
          Number(pendingBulk?.pending || 0);
        setPendingRequestsCount(total);
        return;
      }

      // Members: use limit:1 + total field to avoid fetching full records just for a count
      const page = await charityClient.requests.list({ status: 'pending', skip: 0, limit: 1 });
      setPendingRequestsCount(Number(page?.total ?? (Array.isArray(page) ? page.length : 0)));
    } catch {
      setPendingRequestsCount(0);
    }
  }, [currentUserId, currentUserRole]);

  useEffect(() => {
    if (!currentUserId) return;
    loadPendingRequestsCount();

    const requestPolling = window.setInterval(() => {
      loadPendingRequestsCount();
    }, 60000);

    return () => {
      window.clearInterval(requestPolling);
    };
  }, [currentUserId, loadPendingRequestsCount]);

  useEffect(() => {
    // With the app-shell pattern the window never scrolls, so no body scroll lock needed.
    // Just reset the nav scroll to top when the sidebar opens.
    if (sidebarOpen && sidebarNavRef.current) {
      sidebarNavRef.current.scrollTop = 0;
    }
  }, [sidebarOpen]);

  useEffect(() => {
    setShowWayfinding(recordWayfindingVisit(wayfindingUserKey));
  }, [wayfindingUserKey]);

  useEffect(() => {
    if (!wayfindingUserKey || typeof window === 'undefined') return undefined;

    const handleWayfindingStateChange = (event) => {
      if (event?.detail?.userKey && String(event.detail.userKey) !== String(wayfindingUserKey)) {
        return;
      }
      setShowWayfinding(shouldShowWayfinding(wayfindingUserKey));
    };

    window.addEventListener(WAYFINDING_STATE_EVENT, handleWayfindingStateChange);
    return () => window.removeEventListener(WAYFINDING_STATE_EVENT, handleWayfindingStateChange);
  }, [wayfindingUserKey]);

  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'superadmin';
  const isStaff = isAdmin || currentUser?.role === 'executive';
  const isSuperadmin = currentUser?.role === 'superadmin';
  const bankDetailsEnabled = usePublicSettings().bank_details_enabled !== false;
  const displayName =
    currentUser?.full_name?.trim() ||
    currentUser?.username?.trim() ||
    currentUser?.email?.split('@')[0] ||
    'User';
  const hasRequestsPage = Boolean(pagesConfig?.Pages?.[ROUTE_KEYS.REQUESTS]);

  const navigation = [
    { name: "Dashboard", href: ROUTE_KEYS.DASHBOARD, path: PAGE_PATHS.DASHBOARD, icon: LayoutDashboard, description: "Your home view and daily summary" },
    { name: "Community", href: ROUTE_KEYS.COMMUNITY, path: PAGE_PATHS.COMMUNITY, icon: Users2, description: "Members, collections, and spending" },
    { name: "Members", href: ROUTE_KEYS.MEMBERS, path: PAGE_PATHS.MEMBERS, icon: Users, staffOnly: true, description: "Who is part of the organisation" },
    { name: isStaff ? "Payments" : "My payments", href: ROUTE_KEYS.CHALLANS, path: PAGE_PATHS.CHALLANS, icon: Receipt, description: "Payments, receipts, and proof uploads" },
    { name: "Campaigns", href: ROUTE_KEYS.CAMPAIGNS, path: PAGE_PATHS.CAMPAIGNS, icon: Heart, description: "Causes you can support and track" },
    { name: "Bank Details", href: ROUTE_KEYS.BANK_DETAILS, path: PAGE_PATHS.BANK_DETAILS, icon: Landmark, hidden: !bankDetailsEnabled, description: "Official account and QR for payments" },
    { name: "Relief Fund", href: ROUTE_KEYS.RELIEF, path: PAGE_PATHS.RELIEF, icon: HandHeart, description: "Help for members: death, illness, retirement" },
    // Admins reach Requests in the Admin area; members keep "My Requests".
    ...(hasRequestsPage && !isAdmin
      ? [{
        name: "My Requests",
        href: ROUTE_KEYS.REQUESTS,
        path: '/requests',
        icon: MessageSquare,
        badge: pendingRequestsCount,
        description: "Track changes waiting for approval",
      }]
      : []),
    { name: "Admin area", href: ROUTE_KEYS.ADMIN_AREA, path: PAGE_PATHS.ADMIN_AREA, icon: Shield, staffOnly: true, badge: isAdmin ? pendingRequestsCount : 0, description: "Requests, reports, records, invites, messages and who is who" },
    { name: "Notifications", href: ROUTE_KEYS.NOTIFICATIONS, path: PAGE_PATHS.NOTIFICATIONS, icon: Bell, badge: unreadCount, description: "What is new in your account" },
    { name: "User Guide", href: ROUTE_KEYS.DOCUMENTATION, path: PAGE_PATHS.DOCUMENTATION, icon: FileText, description: "How to use each area of the app" },
  ];

  const filteredNav = navigation.filter(item => {
    if (item.hidden) return false;
    if (item.superadminOnly) return isSuperadmin;
    if (item.adminOnly) return isAdmin;
    if (item.staffOnly) return isStaff;
    return true;
  });

  const mainPages = [ROUTE_KEYS.DASHBOARD, ROUTE_KEYS.COMMUNITY, ROUTE_KEYS.MEMBERS, ROUTE_KEYS.CHALLANS, ROUTE_KEYS.CAMPAIGNS, ROUTE_KEYS.PROFILE];
  const isMainPage = mainPages.includes(currentPageName);

  const handleSidebarTouchStart = useCallback((event) => {
    const touch = event.touches?.[0];
    if (!touch) return;
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
  }, []);

  const handleSidebarTouchEnd = useCallback((event) => {
    if (!sidebarOpen) return;
    if (!window.matchMedia('(max-width: 1023px)').matches) return;

    const touch = event.changedTouches?.[0];
    if (!touch) return;

    const deltaX = touch.clientX - touchStartX.current;
    const deltaY = touch.clientY - touchStartY.current;

    // Close only on a deliberate horizontal left swipe.
    if (deltaX < -56 && Math.abs(deltaY) < 72) {
      setSidebarOpen(false);
    }
  }, [sidebarOpen]);

  return (
    <MemberWatermark>
    <div className="h-[100dvh] overflow-hidden bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900">
      <NotificationManager user={currentUser} />
      <LocationGate />
      <DobGate />
      <NotificationGate />
      <ActivationWelcome />
      <style>{`
        :root {
          --primary: 158 64% 42%;
          --primary-foreground: 0 0% 100%;
        }
        .dark {
          --primary: 158 64% 52%;
          --primary-foreground: 0 0% 100%;
          --background: 222 47% 11%;
          --foreground: 210 40% 98%;
          --card: 222 47% 11%;
          --card-foreground: 210 40% 98%;
          --popover: 222 47% 11%;
          --popover-foreground: 210 40% 98%;
          --secondary: 217 33% 17%;
          --secondary-foreground: 210 40% 98%;
          --muted: 217 33% 17%;
          --muted-foreground: 215 20% 65%;
          --accent: 217 33% 17%;
          --accent-foreground: 210 40% 98%;
          --destructive: 0 63% 31%;
          --destructive-foreground: 210 40% 98%;
          --border: 217 33% 17%;
          --input: 217 33% 17%;
          --ring: 224 71% 4%;
        }
        * {
          -webkit-tap-highlight-color: transparent;
        }
        button, a, [role="button"] {
          user-select: none;
          -webkit-user-select: none;
        }
      `}</style>

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 top-0 z-50 h-[100dvh] w-72 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800
        transition-[left] duration-200 ease-out lg:duration-300
        ${sidebarOpen ? 'left-0' : 'left-[-18rem]'}
        lg:left-0
      `}
        style={{ willChange: 'left' }}
        onTouchStart={handleSidebarTouchStart}
        onTouchEnd={handleSidebarTouchEnd}
      >
        <div className="flex h-full min-h-0 flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              {logoLoadError ? (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                  <Heart className="w-5 h-5 text-white" />
                </div>
              ) : (
                <img
                  src={orgBrand.logoUrl || APP_IMAGES.LOGOS.PRIMARY}
                  alt={`${orgBrand.name} logo`}
                  className="w-10 h-10 rounded-xl object-cover shadow-lg shadow-emerald-500/30"
                  onError={() => setLogoLoadError(true)}
                />
              )}
              <div>
                <h1 className="font-bold text-slate-800 dark:text-white text-lg tracking-tight">                {orgBrand.name}</h1>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{orgBrand.tagline}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav ref={sidebarNavRef} className="flex-1 min-h-0 p-4 space-y-1.5 overflow-y-auto">
            {showWayfinding ? (
              <div className="mb-3 rounded-2xl border border-emerald-100 bg-emerald-50/80 p-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-100">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold">
                    <MapPinned className="h-4 w-4" />
                    Home Map
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissWayfinding(wayfindingUserKey)}
                    className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700/80 hover:text-emerald-900 dark:text-emerald-200/80 dark:hover:text-emerald-50"
                  >
                    Hide
                  </button>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-emerald-800/80 dark:text-emerald-100/80">
                  Dashboard is your front room. Profile and logout are in the account menu below.
                </p>
              </div>
            ) : null}
            {filteredNav.map((item) => {
              const isActive = currentPageName === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 select-none
                    ${isActive
                      ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'}
                  `}
                >
                  <item.icon className={`w-5 h-5 ${isActive ? 'text-emerald-600' : ''}`} />
                  <div className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{language.t(item.name)}</span>
                    {showWayfinding && item.description ? (
                      <span className={`block truncate text-xs ${isActive ? 'text-emerald-600/80 dark:text-emerald-300/80' : 'text-slate-400 dark:text-slate-500'}`}>
                        {language.t(item.description)}
                      </span>
                    ) : null}
                  </div>
                  {item.badge > 0 && (
                    <Badge variant="destructive" className="ml-auto bg-rose-500 hover:bg-rose-500 text-white text-xs px-2">
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              );
            })}
            <PWAInstallButton variant="menu" className="mt-3" onOpen={() => setSidebarOpen(false)} />
          </nav>

          {/* User section */}
          {currentUser && (
            <div className="sticky bottom-0 z-10 mt-auto border-t border-slate-100 bg-white/90 p-4 pb-20 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90 lg:pb-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors select-none">
                    <UserAvatar url={currentUser.avatar_url} name={displayName} size="sm" showAdd />
                    <div className="flex-1 text-left">
                      <p className="font-medium text-slate-800 dark:text-white text-sm truncate">{displayName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{currentUser.role}</p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link to={PAGE_PATHS.PROFILE} onClick={() => setSidebarOpen(false)} className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      {language.t("My Profile")}
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link to={PAGE_PATHS.SETTINGS} onClick={() => setSidebarOpen(false)} className="flex items-center gap-2">
                        <Settings className="w-4 h-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      logout();
                    }}
                    className="text-rose-600"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    {language.t("Logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-72 pb-16 lg:pb-0 h-[100dvh] overflow-y-auto">
        {/* Top bar */}
        <header
          className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800"
          style={{ paddingTop: 'env(safe-area-inset-top)', backgroundImage: 'var(--theme-header-gradient, none)' }}
        >
          <ThemeDecoration themeId={activeThemeId} />
          <div className="flex items-center justify-between px-4 lg:px-8 h-16">
            {!isMainPage ? (
              <BackButton />
            ) : (
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 select-none"
              >
                <Menu className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </button>
            )}

            <div className="flex-1 lg:flex-none">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white hidden lg:block">
                {PAGE_TITLES[currentPageName] || currentPageName}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <PWAInstallButton />
              {isAuthenticated && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => logout()}
                  className="hidden sm:inline-flex"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {language.t("Logout")}
                </Button>
              )}
              {isStaff && (
                <Button variant="ghost" size="icon" className="select-none" aria-label="Search members and payments"
                  onClick={() => setSearchOpen(true)}>
                  <SearchIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </Button>
              )}
              <Link to={PAGE_PATHS.NOTIFICATIONS}>
                <Button variant="ghost" size="icon" className="relative select-none">
                  <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full text-white text-xs flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Button>
              </Link>
              {/* Own photo on every page; tap for the account menu. No photo: initials with a "+". */}
              {currentUser && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button type="button" className="rounded-full select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500" aria-label="Account menu">
                      <UserAvatar url={currentUser.avatar_url} name={displayName} size="sm" showAdd />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60">
                    <div className="flex items-center gap-3 px-2 py-2">
                      <UserAvatar url={currentUser.avatar_url} name={displayName} size="md" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{displayName}</p>
                        <p className="text-xs capitalize text-slate-500">{currentUser.role}</p>
                      </div>
                    </div>
                    {!currentUser.avatar_url && (
                      <DropdownMenuItem asChild>
                        <Link to={`${PAGE_PATHS.PROFILE}?photo=1`} className="flex items-center gap-2 font-medium text-emerald-700">
                          <Camera className="w-4 h-4" />
                          {language.t("Add your photo")}
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                      <Link to={PAGE_PATHS.PROFILE} className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {language.t("My Profile")}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => logout()} className="text-rose-600">
                      <LogOut className="w-4 h-4 mr-2" />
                      {language.t("Logout")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </header>

        <MaintenanceBanner user={currentUser} />
        <AnnouncementBanner userId={currentUser?.id ?? currentUser?.user_id} />

        {/* CORS diagnostic banner — auto-detects misconfigured backend origin */}
        <CorsWarningBanner />

        {/* Page content */}
        <main className="p-4 lg:p-8 pb-20 lg:pb-8" style={{ paddingBottom: 'max(5rem, calc(5rem + env(safe-area-inset-bottom)))' }}>
          {currentPageName === "Dashboard" && <NotificationsOffBar />}
          <SuperadminPasskeyNudge />
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPageName}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Bottom Navigation - Mobile Only */}
      <BottomNav />
      <PWAUpdatePrompt />
      {/* First open on this phone: language and text size; after that, once: fingerprint sign-in */}
      {isStaff && <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />}
      <FirstRunChoices onClosed={() => setFirstRunClosed(true)} />
      {(firstRunClosed || firstRunDone()) && <PasskeyOffer />}
    </div>
    </MemberWatermark>
  );
}