const test = require('node:test');
const assert = require('node:assert/strict');
const { buildDashboardSummary } = require('../src/utils/dashboard');

test('buildDashboardSummary returns zeroed card values when counts are missing', () => {
  assert.deepEqual(buildDashboardSummary({}), {
    connectionsCount: 0,
    unreadNotificationsCount: 0,
    eventsRegisteredCount: 0,
  });
});

test('buildDashboardSummary preserves provided counts', () => {
  assert.deepEqual(buildDashboardSummary({
    connectionsCount: 5,
    unreadNotificationsCount: 2,
    eventsRegisteredCount: 3,
  }), {
    connectionsCount: 5,
    unreadNotificationsCount: 2,
    eventsRegisteredCount: 3,
  });
});
