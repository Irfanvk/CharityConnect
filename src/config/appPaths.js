import { createPageUrl } from '@/utils';

export const APP_BRAND = {
  NAME: 'PMB GCC PORTAL',
  TAGLINE: 'PMB GCC - Official Charity App',
  TITLE: 'PMB GCC PORTAL',
};

export const ROUTE_KEYS = {
  DASHBOARD: 'Dashboard',
  MEMBERS: 'Members',
  CHALLANS: 'Challans',
  CAMPAIGNS: 'Campaigns',
  COMMUNITY: 'Community',
  REPORTS: 'Reports',
  AUDIT_LOGS: 'AuditLogs',
  REQUESTS: 'Requests',
  ADMIN_REQUESTS: 'AdminRequests',
  NOTIFICATIONS: 'Notifications',
  DOCUMENTATION: 'Documentation',
  PROFILE: 'Profile',
  SETTINGS: 'Settings',
  SUPERADMIN_PANEL: 'SuperadminPanel',
  IMPORT: 'Import',
  FUND_UTILIZATION: 'FundUtilization',
  BANK_DETAILS: 'BankDetails',
  RELIEF: 'Relief',
  BANNERS: 'Banners',
  UNFINISHED: 'Unfinished',
  MY_STATEMENT: 'MyStatement',
  ADMIN_AREA: 'AdminArea',
  REVIEW: 'Review',
  MEMBER_OUTREACH: 'MemberOutreach',
  SIGN_IN_LOCATIONS: 'SignInLocations',
  APP_VERSIONS: 'AppVersions',
  WHATS_NEW: 'WhatsNew',
  SYSTEM_HEALTH: 'SystemHealth',
};

export const APP_PATHS = {
  LOGIN: '/login',
  HOME: '/dashboard',
  LANDING: '/',
};


export const PAGE_PATHS = {
  DASHBOARD: createPageUrl(ROUTE_KEYS.DASHBOARD),
  MEMBERS: createPageUrl(ROUTE_KEYS.MEMBERS),
  CHALLANS: createPageUrl(ROUTE_KEYS.CHALLANS),
  CAMPAIGNS: createPageUrl(ROUTE_KEYS.CAMPAIGNS),
  COMMUNITY: createPageUrl(ROUTE_KEYS.COMMUNITY),
  REPORTS: createPageUrl(ROUTE_KEYS.REPORTS),
  AUDIT_LOGS: createPageUrl(ROUTE_KEYS.AUDIT_LOGS),
  REQUESTS: createPageUrl(ROUTE_KEYS.REQUESTS),
  ADMIN_REQUESTS: '/admin/requests',
  NOTIFICATIONS: createPageUrl(ROUTE_KEYS.NOTIFICATIONS),
  DOCUMENTATION: createPageUrl(ROUTE_KEYS.DOCUMENTATION),
  PROFILE: createPageUrl(ROUTE_KEYS.PROFILE),
  SETTINGS: createPageUrl(ROUTE_KEYS.SETTINGS),
  SUPERADMIN_PANEL: createPageUrl(ROUTE_KEYS.SUPERADMIN_PANEL),
  IMPORT: createPageUrl(ROUTE_KEYS.IMPORT),
  FUND_UTILIZATION: createPageUrl(ROUTE_KEYS.FUND_UTILIZATION),
  RELIEF: createPageUrl(ROUTE_KEYS.RELIEF),
  BANNERS: createPageUrl(ROUTE_KEYS.BANNERS),
  UNFINISHED: createPageUrl(ROUTE_KEYS.UNFINISHED),
  ADMIN_AREA: createPageUrl(ROUTE_KEYS.ADMIN_AREA),
  REVIEW: createPageUrl(ROUTE_KEYS.REVIEW),
  MEMBER_OUTREACH: createPageUrl(ROUTE_KEYS.MEMBER_OUTREACH),
  SIGN_IN_LOCATIONS: createPageUrl(ROUTE_KEYS.SIGN_IN_LOCATIONS),
  APP_VERSIONS: createPageUrl(ROUTE_KEYS.APP_VERSIONS),
  WHATS_NEW: createPageUrl(ROUTE_KEYS.WHATS_NEW),
  SYSTEM_HEALTH: createPageUrl(ROUTE_KEYS.SYSTEM_HEALTH),
  MY_STATEMENT: createPageUrl(ROUTE_KEYS.MY_STATEMENT),
  BANK_DETAILS: createPageUrl(ROUTE_KEYS.BANK_DETAILS),
};

export const APP_IMAGES = {
  LOGOS: {
    // PRIMARY: '/brand/app-logo.svg',
    PRIMARY: '/brand/CharityHub.svg',
    // FAVICON: '/brand/app-logo.svg',
    FAVICON: '/brand/CharityHub.svg',
},
  DASHBOARD: {
    SUPERADMIN_WELCOME_BG: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200',
    MEMBER_WELCOME_BG: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1200',
  },
};
