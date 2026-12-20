const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadWorkflow, code, items, run, nodes, gemini, dateOffset } = require('./n8n-runner');


const WF = loadWorkflow('applicant-screening.json');
const applicant = { 'Full Name': 'Tunde Bello', Email: 't@x.com', Role: 'Workshop Supervisor', 'Years of Relevant Experience': 5, 'Anything else we should know?': '' };
const cv = 'Senior auto technician 6 years. Trained 4 junior mechanics. Diagnosed brake and electrical faults daily. '.repeat(3);

async function screen(aiReply) {
  const [cfg] = await run(code(WF, 'Config'));
  const base = { 'Application Form': items([{ json: applicant }]), Config: items([cfg]) };
  const rc = await run(code(WF, 'Role Criteria'), { $: nodes(base), $json: { text: cv } });
  const $ = nodes({ ...base, 'Role Criteria': items(rc) });
  const [out] = await run(code(WF, 'Parse & Validate'), { $, $json: aiReply.json });
  return out.json;
}

test('a strong CV is shortlisted with its score and evidence', async () => {
  const r = await screen(gemini({ score: 84, mustHavesMet: ['6 yrs technician', 'trained 4 mechanics', 'brake/electrical diagnosis'], mustHavesMissing: [], niceToHavesMet: [], summary: 'Strong.', recommendation: 'Shortlist', interviewQuestion: 'Q?' }));
  assert.equal(r.Name, 'Tunde Bello');
  assert.equal(r.Score, 84);
  assert.equal(r.Recommendation, 'Shortlist');
});

test('an unreadable AI answer goes to a human, never auto-rejects', async () => {
  const r = await screen(gemini('not json'));
  assert.notEqual(r.Recommendation, 'Reject');
  assert.ok(r['Review Note'], 'expected a review note');
});
