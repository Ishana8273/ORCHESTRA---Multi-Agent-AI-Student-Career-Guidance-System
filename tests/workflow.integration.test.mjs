import test from 'node:test';
import assert from 'node:assert/strict';

const enabled = process.env.RUN_WORKFLOW_TESTS === '1';
const base = process.env.TEST_BASE_URL || 'http://localhost:3000';

async function runCouncil(candidate) {
  const response = await fetch(new URL('/api/runs', base), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(candidate),
  });
  assert.equal(response.status, 200, `run request failed: ${response.status}`);
  const body = await response.text();
  const events = [...body.matchAll(/^event: ([^\n]+)\ndata: ([^\n]*)/gm)]
    .map((match) => ({ event: match[1], data: JSON.parse(match[2]) }));
  const failure = events.find((event) => event.event === 'error');
  assert.equal(failure, undefined, failure?.data?.message || 'workflow emitted an error');
  const plan = events.find((event) => event.event === 'plan');
  assert.ok(plan, 'workflow did not emit a completed plan');
  return { events, plan: plan.data };
}

test('four-agent workflow persists and reloads a career run (opt-in)', { skip: !enabled }, async () => {
  const candidate = {
    name: `ESE Integration ${Date.now()}`,
    currentRole: 'Student',
    targetRole: 'Junior Python Developer',
    years: '0',
    stack: 'Python, SQL, HTML, CSS',
    focus: 'campus placements',
    notes: 'Integration test profile; do not use as real candidate data.',
    course: 'MCA',
    specialization: 'Computer Applications',
    academicYear: '2nd Year',
    graduationYear: '2027',
    cgpa: '8.2',
    backlogs: '0',
    projects: 'Student Management System; Online Bookstore',
    certifications: 'Java Programming',
    placementStage: 'preparing for placements',
    preferredWorkMode: 'Hybrid',
  };

  const first = await runCouncil(candidate);
  assert.ok(Array.isArray(first.plan.trace));
  assert.ok(first.plan.trace.some((step) => step.agent === 'resume'));
  assert.ok(first.plan.trace.some((step) => step.agent === 'skills'));
  assert.ok(first.plan.trace.some((step) => step.agent === 'job'));
  assert.ok(first.plan.trace.some((step) => step.agent === 'interview'));

  const detailResponse = await fetch(new URL(`/api/runs/${first.plan.id}`, base));
  assert.equal(detailResponse.status, 200);
  const detail = await detailResponse.json();
  assert.equal(detail.id, first.plan.id);
  assert.equal(detail.input.targetRole, candidate.targetRole);
  assert.equal(detail.input.name, candidate.name);
  assert.equal(detail.input.projects, candidate.projects);
  assert.equal(detail.input.course, candidate.course);
  assert.equal(detail.input.cgpa, candidate.cgpa);
  assert.ok(detail.plan && Array.isArray(detail.plan.facts));

  const second = await runCouncil(candidate);
  const feed = second.events.find((event) => event.event === 'feed');
  assert.ok(feed, 'workflow did not report feed/memory metadata');
  assert.ok(feed.data.episodic > 0, 'repeat profile should recover at least one saved memory fact');
});
