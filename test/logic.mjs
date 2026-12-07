import assert from 'node:assert/strict';
import {
  evalBooleanGate,
  addYesNoBranch,
  findEntryNode,
  getOutgoingChoices,
  makeLogicTemplate,
} from '../js/visio-ui/logic-engine.js';

let seq = 1;
const uid = () => `lg_${seq++}`;

// 1. Boolean Gates
assert.equal(evalBooleanGate('AND', [true, true]), true);
assert.equal(evalBooleanGate('AND', [true, false]), false);
assert.equal(evalBooleanGate('OR', [false, true]), true);
assert.equal(evalBooleanGate('NOT', [true]), false);
assert.equal(evalBooleanGate('XOR', [true, true]), false);
assert.equal(evalBooleanGate('XOR', [true, false]), true);
console.log('ok   Boolean gate evaluation (AND, OR, NOT, XOR)');

// 2. All 3 Logic Templates + Simulator path traversal
for (const kind of ['traffic', 'server', 'planner']) {
  const tpl = makeLogicTemplate(kind, uid);
  const entry = findEntryNode(tpl.items);
  assert.ok(entry, `${kind} template has an entry node`);
  const c1 = getOutgoingChoices(tpl.items, entry.id);
  assert.ok(c1.length >= 1, `${kind} entry leads to next step`);
  const decision = c1[0].toId;
  const branches = getOutgoingChoices(tpl.items, decision);
  assert.equal(branches.length, 2, `${kind} first decision has 2 YES/NO branches`);
}
console.log('ok   all 3 Logic templates (Web Traffic, Server Logic, Go/No-Go) walk cleanly');

// 3. 1-Click YES / NO Branch creation
{
  const items = [{ id: 's1', type: 'box', shape: 'process', x: 100, y: 100, w: 160, h: 60, label: 'Start' }];
  const res = addYesNoBranch(items, 's1', uid);
  assert.ok(res && res.items.length === 6, 'spawns decision + YES + NO + 3 connectors');
  const full = [...items, ...res.items];
  const choices = getOutgoingChoices(full, res.decisionId);
  assert.equal(choices.some((c) => c.kind === 'yes'), true, 'has YES choice');
  assert.equal(choices.some((c) => c.kind === 'no'), true, 'has NO choice');
  console.log('ok   1-Click YES / NO decision branch builder');
}
