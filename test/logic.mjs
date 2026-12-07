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

import {
  evaluateExpression,
  evaluateBoardLogic,
  makeFormulaLogicTemplate,
} from '../js/core/logic.js';

// 4. Core Formula & Boolean Expression Engine (no eval)
assert.equal(evaluateExpression('A + B', { A: 12, B: 4 }).value, 16);
assert.equal(evaluateExpression('A - B', { A: 12, B: 4 }).value, 8);
assert.equal(evaluateExpression('A x B', { A: 12, B: 4 }).value, 48);
assert.equal(evaluateExpression('A * B', { A: 12, B: 4 }).value, 48);
assert.equal(evaluateExpression('A / B', { A: 12, B: 4 }).value, 3);
assert.equal(evaluateExpression('(A + B) x 2', { A: 3, B: 7 }).value, 20);
assert.equal(evaluateExpression('IF(A == B, "Same", "Diff")', { A: 5, B: 5 }).value, 'Same');
assert.equal(evaluateExpression('IF A = B THEN YES ELSE NO', { A: 5, B: 6 }).display, 'NO');
assert.equal(evaluateExpression('IF AB THEN "Both" ELSE "Not Both"', { A: true, B: true }).value, 'Both');
assert.equal(evaluateExpression('A OR B', { A: false, B: true }).display, 'YES');
assert.equal(evaluateExpression('A XOR B', { A: true, B: true }).display, 'NO');
assert.equal(evaluateExpression('NOT A', { A: false }).display, 'YES');

// 5. Live Graph Propagation (Formula Lab template)
{
  const tpl = makeFormulaLogicTemplate(uid);
  const byLbl = (s) => tpl.items.find((i) => i.type === 'box' && (i.label || '').includes(s));
  assert.equal(byLbl('Add').data.Result, '16');
  assert.equal(byLbl('Multiply').data.Result, '48');
  assert.equal(byLbl('Divide').data.Result, '3');
  assert.equal(byLbl('IF A > B').data.Result, 'YES');

  // Change Input A from 12 -> 2 and re-evaluate live!
  byLbl('Input A').data.Value = '2';
  evaluateBoardLogic(tpl.items);
  assert.equal(byLbl('Add').data.Result, '6');
  assert.equal(byLbl('Multiply').data.Result, '8');
  assert.equal(byLbl('Divide').data.Result, '0.5');
  assert.equal(byLbl('IF A > B').data.Result, 'NO');
  console.log('ok   Core Formula & Boolean Logic parser (A+B, A-B, AxB, A/B, IF/AND/OR/XOR, graph propagation)');
}
