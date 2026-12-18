// Waits until every named check of one commit has concluded successfully, and fails otherwise.
//
//   node scripts/gate.mjs <owner/repo> <sha> <timeout-minutes> <check> [<check>...]
//
// Reads GITHUB_TOKEN (read access to check runs is enough). A check run that does not exist yet, or
// that has not concluded, counts as pending until the timeout; a concluded run with any conclusion
// other than success fails at once, and so does the timeout. Used by the workflows to gate a job on
// the required checks of the exact commit it runs for (UI-069): Release before it opens or
// publishes anything, the Storybook deploy job before it builds the image.
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * The gate's verdict for `checkRuns`, the GitHub API's check-run list of one commit, against the
 * required check names: `{ verdict: 'pass' }` when every required run concluded successfully,
 * `{ verdict: 'fail', reason }` when one concluded otherwise, and `{ verdict: 'wait', reason }`
 * while a required run is missing or not concluded. When a commit has several runs of one name,
 * the latest by its timestamps decides.
 */
export function checkGate(checkRuns, required) {
  const latest = new Map()
  for (const run of checkRuns) {
    const seen = latest.get(run.name)
    if (!seen || `${run.completed_at ?? ''}${run.started_at ?? ''}` > `${seen.completed_at ?? ''}${seen.started_at ?? ''}`) {
      latest.set(run.name, run)
    }
  }
  for (const name of required) {
    const run = latest.get(name)
    if (!run) return { verdict: 'wait', reason: `the check "${name}" has not started for the commit` }
    if (run.status !== 'completed') return { verdict: 'wait', reason: `the check "${name}" is ${run.status}` }
    if (run.conclusion !== 'success') {
      return { verdict: 'fail', reason: `the check "${name}" concluded ${run.conclusion}` }
    }
  }
  return { verdict: 'pass' }
}

const USAGE = 'usage: node scripts/gate.mjs <owner/repo> <sha> <timeout-minutes> <check> [<check>...]'

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

/**
 * The check runs of one commit, from the GitHub API. A server error returns an empty list, so the
 * caller retries until its timeout; only a commit that does not exist throws (404, or the 422 the
 * check-runs endpoint answers for an unknown SHA).
 */
async function checkRuns(repo, sha) {
  const response = await fetch(`https://api.github.com/repos/${repo}/commits/${encodeURIComponent(sha)}/check-runs`, {
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${process.env.GITHUB_TOKEN ?? ''}`,
      'x-github-api-version': '2022-11-28',
    },
  })
  if (response.status === 404 || response.status === 422) throw new Error(`no commit ${sha} in ${repo}`)
  if (!response.ok) return []
  const { check_runs: runs } = await response.json()
  return runs
}

async function main() {
  const [repo, sha, minutes, ...required] = process.argv.slice(2)
  if (!repo || !sha || !minutes || required.length === 0) {
    console.error(USAGE)
    process.exit(2)
  }
  const deadline = Date.now() + Number(minutes) * 60_000
  for (;;) {
    const gate = checkGate(await checkRuns(repo, sha), required)
    if (gate.verdict === 'fail') {
      console.error(`gate: ${gate.reason}`)
      process.exit(1)
    }
    if (gate.verdict === 'pass') {
      console.log(`gate: ${required.join(', ')} passed for ${sha}`)
      return
    }
    if (Date.now() > deadline) {
      console.error(`gate: ${gate.reason}, still pending after ${minutes} minutes`)
      process.exit(1)
    }
    await sleep(20_000)
  }
}

// Not run on import, so the exported function stays testable without a token.
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  await main()
}
