const allRoles = ['student', 'alumni', 'faculty', 'placement', 'admin'];

export const publicNav = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
  { label: 'Login', path: '/login' },
  { label: 'Register', path: '/register' },
];

export const appNav = [
  { label: 'Dashboard', path: '/dashboard', roles: allRoles, icon: '🏠' },
  { label: 'Feed', path: '/feed', roles: allRoles, icon: '📰' },
  { label: 'Profile', path: '/profile/me', roles: allRoles, icon: '👤' },
  { label: 'Connections', path: '/connections', roles: ['student', 'alumni', 'faculty'], icon: '🤝' },
  { label: 'Communities', path: '/communities', roles: allRoles, icon: '👥' },
  { label: 'Messages', path: '/messages', roles: allRoles, icon: '💬' },
  { label: 'Jobs', path: '/jobs', roles: allRoles, icon: '💼' },
  { label: 'Referrals', path: '/referrals', roles: ['student', 'alumni', 'placement'], icon: '🎯' },
  { label: 'Mentorship', path: '/mentorship', roles: ['student', 'alumni'], icon: '🎓' },
  { label: 'Events', path: '/events', roles: allRoles, icon: '📅' },
  { label: 'Announcements', path: '/announcements', roles: ['faculty', 'placement', 'admin'], icon: '📢' },
  { label: 'Alumni Directory', path: '/alumni-directory', roles: allRoles, icon: '🏛️' },
  { label: 'Resources', path: '/resources', roles: allRoles, icon: '📚' },
  { label: 'Notifications', path: '/notifications', roles: allRoles, icon: '🔔' },
  { label: 'Admin Panel', path: '/admin', roles: ['admin'], icon: '⚙️' },
];

export const getNavForRole = (role) =>
  appNav.filter((item) => item.roles.includes(role || 'student'));

export const moduleCards = [
  {
    title: 'Social Feed',
    description: 'Create posts, like, comment, and share campus updates.',
    path: '/feed',
    roles: allRoles,
  },
  {
    title: 'Connections',
    description: 'Send requests, follow peers, and grow your network.',
    path: '/connections',
    roles: ['student', 'alumni', 'faculty'],
  },
  {
    title: 'Communities',
    description: 'Join clubs, departments, and batch groups.',
    path: '/communities',
    roles: allRoles,
  },
  {
    title: 'Mentorship',
    description: 'Book sessions, get career guidance and mock interviews.',
    path: '/mentorship',
    roles: ['student', 'alumni'],
  },
  {
    title: 'Referrals',
    description: 'Apply for alumni referrals and track status.',
    path: '/referrals',
    roles: ['student', 'alumni', 'placement'],
  },
  {
    title: 'Jobs & Internships',
    description: 'Search roles, save opportunities, and apply.',
    path: '/jobs',
    roles: allRoles,
  },
  {
    title: 'Events',
    description: 'Hackathons, workshops, alumni meets, and placement drives.',
    path: '/events',
    roles: allRoles,
  },
  {
    title: 'Messages',
    description: 'One-to-one and group chat with file sharing.',
    path: '/messages',
    roles: allRoles,
  },
  {
    title: 'Alumni Directory',
    description: 'Search alumni by company, location, and batch.',
    path: '/alumni-directory',
    roles: allRoles,
  },
  {
    title: 'Career Resources',
    description: 'Interview guides, roadmaps, and resume templates.',
    path: '/resources',
    roles: allRoles,
  },
];

export const getModulesForRole = (role) =>
  moduleCards.filter((item) => item.roles.includes(role || 'student'));
