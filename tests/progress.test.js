import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summariseMilestones } from '../progress.js';

test('picks the lowest-numbered open milestone and counts its tasks', () => {
  const milestones = [
    { number: 2, title: 'Week 2', open_issues: 5, closed_issues: 0 },
    { number: 1, title: 'Week 1: Shift API', open_issues: 15, closed_issues: 3 },
  ];

  assert.deepEqual(summariseMilestones(milestones), {
    title: 'Week 1: Shift API',
    closed: 3,
    total: 18,
    percent: 17,
  });
});

test('returns null when no milestone is open', () => {
  assert.equal(summariseMilestones([]), null);
});

test('returns null for a GitHub API error body', () => {
  assert.equal(summariseMilestones({ message: 'API rate limit exceeded' }), null);
});

test('reports 0 percent for a milestone with no issues', () => {
  const summary = summariseMilestones([{ number: 1, title: 'W', open_issues: 0, closed_issues: 0 }]);

  assert.equal(summary.percent, 0);
  assert.equal(summary.total, 0);
});
