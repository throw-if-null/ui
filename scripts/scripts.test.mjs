// Feature: the local verification scripts. Boundary: the functions that scripts/verify.mjs and
// scripts/test-mutations.mjs export. `npm run test:scripts` runs it, and `npm run verify` checks the
// first test before it runs a step.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applyEdit } from './test-mutations.mjs'
import { assertStepsMatchCi, ciCheckCommands, STEPS } from './verify.mjs'

test('verify-matches-ci: the steps of verify are the run commands of the check job, in order', () => {
  assertStepsMatchCi()
})

test('verify-matches-ci: a step added to or removed from ci.yml is reported', () => {
  const yaml = `jobs:
  check:
    steps:
      - run: npm ci
${STEPS.map(step => `      - run: ${step.ci}`).join('\n')}
      - run: npm run extra
  deploy:
    steps:
      - run: npm run not-in-check
`
  assert.deepEqual(ciCheckCommands(yaml).slice(-1), ['npm run extra'])
  assert.throws(() => assertStepsMatchCi(yaml), /differ/)
  assert.throws(() => assertStepsMatchCi(yaml.replace('npm run extra', 'npm run lint')), /differ/)
})

test('verify-matches-ci: a multi-line run in the check job is refused', () => {
  assert.throws(() => ciCheckCommands('  check:\n    steps:\n      - run: |\n          npm run lint\n'), /multi-line/)
})

test('mutation-find: the find text must occur exactly once', () => {
  assert.equal(applyEdit('a b c', 'b', 'x'), 'a x c')
  assert.throws(() => applyEdit('a b c', 'z', 'x'), /not found/)
  assert.throws(() => applyEdit('a b b', 'b', 'x'), /more than once/)
  assert.throws(() => applyEdit('a b', '', 'x'), /non-empty/)
})
