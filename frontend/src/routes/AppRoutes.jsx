import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';
import HomePage from '../pages/public/HomePage';
import AboutPage from '../pages/public/AboutPage';
import ContactPage from '../pages/public/ContactPage';
import VerifyEmailPage from '../pages/auth/VerifyEmailPage';
import RequireAuth from '../components/layout/RequireAuth';
import RequireRole from '../components/layout/RequireRole';
import AppLayout from '../components/layout/AppLayout';

// Authenticated-area pages are code-split from the public/auth bundle — anonymous
// visitors (landing page, login) never need to download the whole app up front.
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'));
const FeedPage = lazy(() => import('../pages/feed/FeedPage'));
const ProfilePage = lazy(() => import('../pages/profile/ProfilePage'));
const ConnectionsPage = lazy(() => import('../pages/connections/ConnectionsPage'));
const CommunitiesPage = lazy(() => import('../pages/communities/CommunitiesPage'));
const JobsPage = lazy(() => import('../pages/jobs/JobsPage'));
const ReferralsPage = lazy(() => import('../pages/referrals/ReferralsPage'));
const EventsPage = lazy(() => import('../pages/events/EventsPage'));
const MessagesPage = lazy(() => import('../pages/messages/MessagesPage'));
const MentorshipPage = lazy(() => import('../pages/mentorship/MentorshipPage'));
const NotificationsPage = lazy(() => import('../pages/notifications/NotificationsPage'));
const AnnouncementsPage = lazy(() => import('../pages/announcements/AnnouncementsPage'));
const AlumniDirectoryPage = lazy(() => import('../pages/alumni/AlumniDirectoryPage'));
const ResourcesPage = lazy(() => import('../pages/resources/ResourcesPage'));
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));

const RouteFallback = () => (
  <div className="flex min-h-[50vh] items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
  </div>
);

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route path="/verify-email" element={<VerifyEmailPage />} />

    <Route
      element={
        <RequireAuth>
          <Suspense fallback={<RouteFallback />}>
            <AppLayout />
          </Suspense>
        </RequireAuth>
      }
    >
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/feed" element={<FeedPage />} />
      <Route path="/profile/:id" element={<ProfilePage />} />
      <Route path="/connections" element={<ConnectionsPage />} />
      <Route path="/communities" element={<CommunitiesPage />} />
      <Route path="/jobs" element={<JobsPage />} />
      <Route path="/referrals" element={<ReferralsPage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/messages" element={<MessagesPage />} />
      <Route path="/mentorship" element={<MentorshipPage />} />
      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="/announcements" element={<AnnouncementsPage />} />
      <Route path="/alumni-directory" element={<AlumniDirectoryPage />} />
      <Route path="/resources" element={<ResourcesPage />} />
      <Route
        path="/admin"
        element={
          <RequireRole roles={['admin']}>
            <AdminDashboardPage />
          </RequireRole>
        }
      />
    </Route>

    <Route path="*" element={<Navigate to="/" />} />
  </Routes>
);

export default AppRoutes;
