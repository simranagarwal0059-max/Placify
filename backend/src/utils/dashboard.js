const buildDashboardSummary = (counts = {}) => ({
  connectionsCount: counts.connectionsCount ?? 0,
  unreadNotificationsCount: counts.unreadNotificationsCount ?? 0,
  eventsRegisteredCount: counts.eventsRegisteredCount ?? 0,
});

module.exports = { buildDashboardSummary };
