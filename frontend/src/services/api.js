import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout, setCredentials } from '../features/auth/authSlice';

if (!import.meta.env.VITE_API_URL && import.meta.env.PROD) {
  // eslint-disable-next-line no-console
  console.error('VITE_API_URL is not set — falling back to localhost, which will not work in production.');
}

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    // Access token lives only in Redux memory — never localStorage — to limit XSS blast radius.
    const token = getState().auth?.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Concurrent requests that all 401 at once must not each independently call /auth/refresh:
// the backend rotates the refresh token on every use, so a second parallel refresh call
// would be issued a token the first call already invalidated, causing a spurious logout.
// This module-level promise makes every concurrent 401 await the SAME in-flight refresh.
let refreshPromise = null;

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    if (!refreshPromise) {
      refreshPromise = baseQuery({ url: 'auth/refresh', method: 'POST' }, api, extraOptions)
        .finally(() => {
          refreshPromise = null;
        });
    }

    const refreshResult = await refreshPromise;

    if (refreshResult.data?.success && refreshResult.data?.data?.accessToken) {
      const token = refreshResult.data.data.accessToken;
      const currentUser = api.getState().auth?.user;
      api.dispatch(setCredentials({ user: currentUser, accessToken: token }));
      result = await baseQuery(args, api, extraOptions);
    } else {
      api.dispatch(logout());
    }
  }

  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Auth', 'Profile', 'Posts', 'Comments', 'Connections', 'Communities',
    'Jobs', 'Referrals', 'Events', 'Messages', 'Notifications', 'Mentorship',
    'Resources', 'Admin', 'Users',
  ],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({ url: 'auth/login', method: 'POST', body: credentials }),
      invalidatesTags: ['Auth'],
    }),
    register: builder.mutation({
      query: (payload) => ({ url: 'auth/register', method: 'POST', body: payload }),
    }),
    verifyEmail: builder.mutation({
      query: ({ token, id }) => ({ url: `auth/verify-email?token=${encodeURIComponent(token)}&id=${encodeURIComponent(id)}` }),
    }),
    forgotPassword: builder.mutation({
      query: (body) => ({ url: 'auth/forgot-password', method: 'POST', body }),
    }),
    resetPassword: builder.mutation({
      query: (body) => ({ url: 'auth/reset-password', method: 'POST', body }),
    }),
    logout: builder.mutation({
      query: () => ({ url: 'auth/logout', method: 'POST' }),
    }),
    refresh: builder.mutation({
      query: () => ({ url: 'auth/refresh', method: 'POST' }),
    }),
    getMe: builder.query({
      query: () => 'auth/me',
      providesTags: ['Auth'],
    }),
    getUsers: builder.query({
      query: () => 'users',
      providesTags: ['Users'],
    }),
    getMyProfile: builder.query({
      query: () => 'profiles/me',
      providesTags: ['Profile'],
    }),
    updateMyProfile: builder.mutation({
      query: (body) => ({ url: 'profiles/me', method: 'PUT', body }),
      invalidatesTags: ['Profile'],
    }),
    getProfileByUser: builder.query({
      query: (userId) => `profiles/user/${userId}`,
      providesTags: ['Profile'],
    }),
    searchAlumni: builder.query({
      query: (params) => ({ url: 'profiles/alumni/directory', params }),
    }),
    getPosts: builder.query({
      query: (params) => ({ url: 'posts', params }),
      providesTags: ['Posts'],
    }),
    createPost: builder.mutation({
      query: (body) => ({ url: 'posts', method: 'POST', body }),
      invalidatesTags: ['Posts'],
    }),
    deletePost: builder.mutation({
      query: (id) => ({ url: `posts/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Posts'],
    }),
    togglePostLike: builder.mutation({
      query: (id) => ({ url: `posts/${id}/like`, method: 'POST' }),
      invalidatesTags: ['Posts'],
    }),
    getComments: builder.query({
      query: (postId) => `comments/post/${postId}`,
      providesTags: ['Comments'],
    }),
    createComment: builder.mutation({
      query: (body) => ({ url: 'comments', method: 'POST', body }),
      invalidatesTags: ['Comments', 'Posts'],
    }),
    getConnections: builder.query({
      query: () => 'connections',
      providesTags: ['Connections'],
    }),
    getDashboardSummary: builder.query({
      query: () => 'connections/dashboard-summary',
    }),
    getConnectionRequests: builder.query({
      query: () => 'connections/requests',
      providesTags: ['Connections'],
    }),
    sendConnectionRequest: builder.mutation({
      query: (recipientId) => ({ url: 'connections/request', method: 'POST', body: { recipientId } }),
      invalidatesTags: ['Connections'],
    }),
    respondConnection: builder.mutation({
      query: ({ id, status }) => ({ url: `connections/${id}/respond`, method: 'PATCH', body: { status } }),
      invalidatesTags: ['Connections'],
    }),
    getCommunities: builder.query({
      query: (params) => ({ url: 'communities', params }),
      providesTags: ['Communities'],
    }),
    createCommunity: builder.mutation({
      query: (body) => ({ url: 'communities', method: 'POST', body }),
      invalidatesTags: ['Communities'],
    }),
    joinCommunity: builder.mutation({
      query: (id) => ({ url: `communities/${id}/join`, method: 'POST' }),
      invalidatesTags: ['Communities'],
    }),
    getJobs: builder.query({
      query: (params) => ({ url: 'jobs', params }),
      providesTags: ['Jobs'],
    }),
    createJob: builder.mutation({
      query: (body) => ({ url: 'jobs', method: 'POST', body }),
      invalidatesTags: ['Jobs'],
    }),
    applyJob: builder.mutation({
      query: ({ id, ...body }) => ({ url: `jobs/${id}/apply`, method: 'POST', body }),
      invalidatesTags: ['Jobs'],
    }),
    getReferrals: builder.query({
      query: () => 'referrals',
      providesTags: ['Referrals'],
    }),
    createReferral: builder.mutation({
      query: (body) => ({ url: 'referrals', method: 'POST', body }),
      invalidatesTags: ['Referrals'],
    }),
    applyReferral: builder.mutation({
      query: ({ id, ...body }) => ({ url: `referrals/${id}/apply`, method: 'POST', body }),
      invalidatesTags: ['Referrals'],
    }),
    getMyReferralApplications: builder.query({
      query: () => 'referrals/applications/me',
      providesTags: ['Referrals'],
    }),
    getEvents: builder.query({
      query: () => 'events',
      providesTags: ['Events'],
    }),
    createEvent: builder.mutation({
      query: (body) => ({ url: 'events', method: 'POST', body }),
      invalidatesTags: ['Events'],
    }),
    registerEvent: builder.mutation({
      query: (id) => ({ url: `events/${id}/register`, method: 'POST' }),
      invalidatesTags: ['Events'],
    }),
    getMyEventRegistrations: builder.query({
      query: () => 'events/registrations/me',
      providesTags: ['Events'],
    }),
    getMentors: builder.query({
      query: () => 'mentorship/mentors',
      providesTags: ['Mentorship'],
    }),
    getMentorshipRequests: builder.query({
      query: () => 'mentorship/requests',
      providesTags: ['Mentorship'],
    }),
    createMentorshipRequest: builder.mutation({
      query: (body) => ({ url: 'mentorship/requests', method: 'POST', body }),
      invalidatesTags: ['Mentorship'],
    }),
    updateMentorshipRequest: builder.mutation({
      query: ({ id, ...body }) => ({ url: `mentorship/requests/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Mentorship'],
    }),
    getConversations: builder.query({
      query: () => 'messages/conversations',
      providesTags: ['Messages'],
    }),
    createConversation: builder.mutation({
      query: (body) => ({ url: 'messages/conversations', method: 'POST', body }),
      invalidatesTags: ['Messages'],
    }),
    getMessages: builder.query({
      query: (id) => `messages/conversations/${id}`,
      providesTags: ['Messages'],
    }),
    sendMessage: builder.mutation({
      query: ({ id, ...body }) => ({ url: `messages/conversations/${id}`, method: 'POST', body }),
      invalidatesTags: ['Messages'],
    }),
    getNotifications: builder.query({
      query: () => 'notifications',
      providesTags: ['Notifications'],
    }),
    markNotificationRead: builder.mutation({
      query: (id) => ({ url: `notifications/${id}/read`, method: 'PATCH' }),
      invalidatesTags: ['Notifications'],
    }),
    markAllNotificationsRead: builder.mutation({
      query: () => ({ url: 'notifications/read-all', method: 'PATCH' }),
      invalidatesTags: ['Notifications'],
    }),
    getResources: builder.query({
      query: (params) => ({ url: 'resources', params }),
      providesTags: ['Resources'],
    }),
    createResource: builder.mutation({
      query: (body) => ({ url: 'resources', method: 'POST', body }),
      invalidatesTags: ['Resources'],
    }),
    getAdminStats: builder.query({
      query: () => 'admin/stats',
      providesTags: ['Admin'],
    }),
    getAdminUsers: builder.query({
      query: () => 'admin/users',
      providesTags: ['Admin'],
    }),
    getPendingAlumni: builder.query({
      query: () => 'admin/alumni/pending',
      providesTags: ['Admin'],
    }),
    verifyAlumni: builder.mutation({
      query: (id) => ({ url: `admin/users/${id}/verify-alumni`, method: 'PATCH' }),
      invalidatesTags: ['Admin'],
    }),
  }),
});

export const {
  useLoginMutation, useRegisterMutation, useVerifyEmailMutation, useRefreshMutation,
  useForgotPasswordMutation, useResetPasswordMutation, useLogoutMutation,
  useGetMeQuery, useLazyGetMeQuery, useGetUsersQuery,
  useGetMyProfileQuery, useUpdateMyProfileMutation, useGetProfileByUserQuery, useSearchAlumniQuery,
  useGetPostsQuery, useCreatePostMutation, useDeletePostMutation, useTogglePostLikeMutation,
  useGetCommentsQuery, useCreateCommentMutation,
  useGetConnectionsQuery, useGetDashboardSummaryQuery, useGetConnectionRequestsQuery, useSendConnectionRequestMutation, useRespondConnectionMutation,
  useGetCommunitiesQuery, useCreateCommunityMutation, useJoinCommunityMutation,
  useGetJobsQuery, useCreateJobMutation, useApplyJobMutation,
  useGetReferralsQuery, useCreateReferralMutation, useApplyReferralMutation, useGetMyReferralApplicationsQuery,
  useGetEventsQuery, useCreateEventMutation, useRegisterEventMutation, useGetMyEventRegistrationsQuery,
  useGetMentorsQuery, useGetMentorshipRequestsQuery, useCreateMentorshipRequestMutation, useUpdateMentorshipRequestMutation,
  useGetConversationsQuery, useCreateConversationMutation, useGetMessagesQuery, useSendMessageMutation,
  useGetNotificationsQuery, useMarkNotificationReadMutation, useMarkAllNotificationsReadMutation,
  useGetResourcesQuery, useCreateResourceMutation,
  useGetAdminStatsQuery, useGetAdminUsersQuery, useGetPendingAlumniQuery, useVerifyAlumniMutation,
} = api;
