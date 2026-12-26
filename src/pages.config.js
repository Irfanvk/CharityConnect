/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AuditLogs from './pages/AuditLogs';
import BankDetails from './pages/BankDetails';
import AdminRequests from './pages/AdminRequests';
import Campaigns from './pages/Campaigns';
import Challans from './pages/Challans';
import Community from './pages/Community';
import Dashboard from './pages/Dashboard';
import FundUtilization from './pages/FundUtilization';
import Relief from './pages/Relief';
import Banners from './pages/Banners';
import Unfinished from './pages/Unfinished';
import AdminArea from './pages/AdminArea';
import ShareReceive from './pages/ShareReceive';
import Review from './pages/Review';
import MemberOutreach from './pages/MemberOutreach';
import SignInLocations from './pages/SignInLocations';
import AppVersions from './pages/AppVersions';
import WhatsNew from './pages/WhatsNew';
import SystemHealth from './pages/SystemHealth';
import MyStatement from './pages/MyStatement';
import Documentation from './pages/Documentation';
import Import from './pages/Import';
import MemberRequests from './pages/MemberRequests';
import Members from './pages/Members';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Register from './pages/Register';
import Activate from './pages/Activate';
import Join from './pages/Join';
import Reports from './pages/Reports';
import Requests from './pages/Requests';
import Settings from './pages/Settings';
import SuperadminPanel from './pages/SuperadminPanel';
import Landing from './pages/Landing';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminRequests": AdminRequests,
    "AuditLogs": AuditLogs,
    "BankDetails": BankDetails,
    "Campaigns": Campaigns,
    "Challans": Challans,
    "Community": Community,
    "Dashboard": Dashboard,
    "FundUtilization": FundUtilization,
    "Relief": Relief,
    "Banners": Banners,
    "Unfinished": Unfinished,
    "AdminArea": AdminArea,
    "ShareReceive": ShareReceive,
    "Review": Review,
    "MemberOutreach": MemberOutreach,
    "SignInLocations": SignInLocations,
    "AppVersions": AppVersions,
    "WhatsNew": WhatsNew,
    "SystemHealth": SystemHealth,
    "MyStatement": MyStatement,
    "Documentation": Documentation,
    "Import": Import,
    "MemberRequests": MemberRequests,
    "Members": Members,
    "Notifications": Notifications,
    "Profile": Profile,
    "Register": Register,
    "Reports": Reports,
    "Requests": Requests,
    "Settings": Settings,
    "SuperadminPanel": SuperadminPanel,
}

export const PUBLIC_PAGES = {
    "Landing": Landing,
    "Login": Login,
    "Register": Register,
    "Activate": Activate,
    "Join": Join,
    "ForgotPassword": ForgotPassword,
    "ResetPassword": ResetPassword,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    PUBLIC_PAGES: PUBLIC_PAGES,
    Layout: __Layout,
};