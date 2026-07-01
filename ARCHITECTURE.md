# Campus Social Network + Alumni Platform

## 1. High-Level System Architecture

- Frontend: React, Vite, Redux Toolkit, RTK Query, Tailwind CSS, ShadCN UI, Framer Motion, React Hook Form, Zod, Socket.io Client.
- Backend: Node.js, Express, MongoDB Atlas, Mongoose, JWT, Bcrypt, Multer, Cloudinary, Nodemailer, Socket.io.
- Deployment: Frontend on Vercel, Backend on Render, Database on MongoDB Atlas, reverse proxy via Nginx in Docker Compose for local production.

### Core Services
- Auth Service: JWT access and refresh tokens, HttpOnly cookies, RBAC.
- User/Profile Service: profile enrichment for students, alumni, faculty, placement officers.
- Social Feed Service: posts, likes, comments, shares, trending.
- Networking Service: connections, follows, mutuals.
- Community Service: creation, membership, feeds, polls.
- Mentorship Service: mentor discovery, session tracking, feedback.
- Referral/Jobs Service: referral and job pipelines.
- Events Service: registration, attendance, QR check-in.
- Messaging Service: real-time chat and notifications.
- Admin Service: moderation, verification, analytics.

## 2. Database ER Diagram (text)

Entities:
- users → has one profile
- profiles → referenced by users
- posts → belongs to users and communities
- comments → belongs to posts, nested replies
- likes → polymorphic relations to posts and comments
- connections → sender/receiver between users
- communities → has many members
- communityMembers → user membership and roles
- jobs → created by alumni/faculty/placement
- jobApplications → candidates apply to jobs
- referrals → created by alumni
- referralApplications → applications to referrals
- events → created by campus community
- eventRegistrations → attendees status
- conversations → one-to-one or group chat containers
- messages → belong to conversations
- notifications → target users and event hooks
- mentorshipRequests → student-alumni mentorship workflow
- resources → career content and bookmarks
- reports → platform moderation cases

Relationships:
- User 1:n Post, Comment, Like, Notification, Message, MentorshipRequest, Referral, Job, Event
- User 1:1 Profile
- Community 1:n Post, Poll
- Conversation n:m User
- Job 1:n JobApplication
- Referral 1:n ReferralApplication
- Event 1:n EventRegistration

## 3. Complete Folder Structure

Frontend:
```
frontend/
  package.json
  vite.config.js
  postcss.config.js
  tailwind.config.js
  public/
    index.html
    favicon.ico
  src/
    assets/
    components/
      layout/
      ui/
      feed/
      auth/
      profile/
      community/
      jobs/
      events/
      messaging/
      notifications/
    features/
      auth/
      feed/
      profile/
      connections/
      communities/
      jobs/
      events/
      mentorship/
      notifications/
      admin/
    hooks/
    routes/
    services/
    store/
    styles/
    types/
    utils/
    App.jsx
    main.jsx
```

Backend:
```
backend/
  package.json
  server.js
  .env.example
  Dockerfile
  docker-compose.yml
  nginx.conf
  src/
    config/
      db.js
      cloudinary.js
    controllers/
      auth.controller.js
      user.controller.js
      profile.controller.js
      post.controller.js
      comment.controller.js
      community.controller.js
      job.controller.js
      referral.controller.js
      event.controller.js
      message.controller.js
      notification.controller.js
      admin.controller.js
      mentorship.controller.js
    middleware/
      auth.middleware.js
      role.middleware.js
      rateLimiter.middleware.js
      upload.middleware.js
      error.middleware.js
      validation.middleware.js
    models/
      user.model.js
      profile.model.js
      post.model.js
      comment.model.js
      like.model.js
      connection.model.js
      community.model.js
      communityMember.model.js
      job.model.js
      jobApplication.model.js
      referral.model.js
      referralApplication.model.js
      event.model.js
      eventRegistration.model.js
      conversation.model.js
      message.model.js
      notification.model.js
      mentorshipRequest.model.js
      resource.model.js
      report.model.js
    routes/
      auth.routes.js
      users.routes.js
      profiles.routes.js
      posts.routes.js
      comments.routes.js
      communities.routes.js
      jobs.routes.js
      referrals.routes.js
      events.routes.js
      messages.routes.js
      notifications.routes.js
      admin.routes.js
      mentorship.routes.js
      index.js
    utils/
      jwt.js
      mailer.js
      socket.js
      aggregation.js
      pagination.js
```

## 4. MongoDB Schemas

A core set of Mongoose schemas is included in `backend/src/models/`. These schemas implement indexes, relationships, and validation for enterprise-scale use.

## 5. Backend Architecture

- Express API router layer and controller layer
- Middleware for auth, RBAC, validation, error handling, file uploads
- Mongoose models with schema indexes
- Socket.io server module for realtime chat and notifications
- Cloudinary integration for images and documents
- Nodemailer workflows for email verification and password reset

## 6. API Documentation

The backend exposes REST API groups:
- `/api/auth`
- `/api/users`
- `/api/profiles`
- `/api/posts`
- `/api/comments`
- `/api/communities`
- `/api/jobs`
- `/api/referrals`
- `/api/events`
- `/api/messages`
- `/api/notifications`
- `/api/admin`
- `/api/mentorship`

Each endpoint supports validation, role enforcement, and consistent JSON responses.

## 7. Frontend Architecture

- React application bootstrapped with Vite
- Nested route definitions by user role
- RTK Query slices for each service domain
- Shared UI system with ShadCN and Tailwind
- Form handling via React Hook Form + Zod
- Optimistic updates and infinite scroll patterns
- Socket.io client for realtime notifications and chat

## 8. UI Component Tree

Key reusable components:
- `AppShell`, `TopNav`, `SideNav`, `PageHeader`, `Card`, `Avatar`, `Button`, `Badge`, `Modal`, `FormField`, `DataTable`, `Pagination`, `Toast`
- Domain components: `PostItem`, `CommentList`, `ConnectionCard`, `CommunityCard`, `JobCard`, `EventCard`, `ChatWindow`, `NotificationBell`, `MentorCard`, `ReferralCard`

## 9. Authentication Flow

1. Register / login via `/api/auth`
2. Backend returns access token and refresh token in HttpOnly cookie
3. Frontend stores user session in Redux
4. Protected routes validate token and refresh on expiration
5. Email verification and forgot/reset password flows supported
6. Admin approval for alumni verification

## 10. Socket.io Architecture

- Single Socket.io server attached to Express HTTP server
- Namespaces for `chat`, `notifications`, `events`
- Authentication via JWT handshake
- User-room membership by user ID and community channels
- Events: `message`, `typing`, `notification`, `presence`, `event-update`, `referral-update`, `mentor-session`

## 11. Admin Dashboard Design

Admin functionality covers:
- Users: search, filter, verify, suspend, role assignment
- Alumni verification queue
- Content moderation: posts, comments, reports
- Reports analytics and engagement metrics
- Event & resource management
- System settings

## 12. Analytics Design

Dashboard KPIs:
- Total Students / Alumni / Faculty / Placement Officers
- Active users, weekly active users, retention
- Communities created, event registrations, referrals posted
- Job application conversion, mentorship matches
- Monthly growth charts, engagement heatmaps, community activity trends

## 13. Security Design

Implemented patterns:
- JWT access + refresh tokens, HttpOnly secure cookies
- RBAC middleware
- Rate limiting on auth and write endpoints
- Helmet headers and CORS policy
- XSS sanitization, input validation with Zod on frontend and express-validator / custom validators on backend
- File type and size validation for uploads
- CSRF protection via double-submit cookie pattern and SameSite settings
- Password hashing with bcrypt

## 14. Deployment Architecture

- Frontend: Vercel with production build from Vite
- Backend: Render or AWS/GCP with Docker support
- MongoDB Atlas for the database
- Cloudinary for media assets
- Nginx reverse proxy in Docker Compose for local staging

## 15. Docker Setup

Local Docker Compose includes:
- `backend` service
- `frontend` service
- `mongo` service
- `nginx` reverse proxy

## 16. CI/CD Pipeline

GitHub Actions pipeline plan:
- `lint`, `test`, `build` for frontend and backend
- `docker build` and `push` for services
- `deploy` step for frontend to Vercel and backend to Render

## 17. Implementation Roadmap

1. Convert frontend to Vite and install dependencies
2. Build auth and profile backend APIs
3. Implement social feed and networking modules
4. Add communities, jobs, referrals, events, mentorship flows
5. Add real-time chat, notifications, and admin analytics
6. Build UI pages and responsive design
7. Harden security, deploy with Docker and CI/CD

## 18. Production Readiness Checklist

- [x] Schema validation and indexing
- [x] Auth + RBAC + secure cookie flows
- [x] Middleware for errors, rate limiting, security
- [x] Socket.io realtime architecture
- [x] Deployment config files
- [x] Documentation for folder structure and API design
