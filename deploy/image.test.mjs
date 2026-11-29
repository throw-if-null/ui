// Feature: Storybook image. Boundary: HTTP on the container's port 80.
//
// Environment: IMAGE_UNDER_TEST (the image to run), EXPECTED_VERSION (the hash in /version.txt),
// CONTAINER_CLI (`docker` by default, `podman` works too).
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { after, before, test } from 'node:test'

const cli = process.env.CONTAINER_CLI || 'docker'
const image = process.env.IMAGE_UNDER_TEST
const expectedVersion = process.env.EXPECTED_VERSION
let container
let base

before(async () => {
  assert.ok(image, 'IMAGE_UNDER_TEST is required')
  assert.ok(expectedVersion, 'EXPECTED_VERSION is required')
  container = execFileSync(cli, ['run', '-d', '-p', '127.0.0.1::80', image], { encoding: 'utf8' }).trim()
  const hostPort = execFileSync(cli, ['port', container, '80'], { encoding: 'utf8' }).trim().split('\n')[0]
  base = `http://${hostPort}`
  const deadline = Date.now() + 10_000
  for (;;) {
    try {
      await fetch(`${base}/`)
      return
    } catch (error) {
      if (Date.now() > deadline) throw error
      await new Promise(resolve => setTimeout(resolve, 200))
    }
  }
})

after(() => {
  if (container) execFileSync(cli, ['rm', '-f', container], { stdio: 'ignore' })
})

test('image-serves-storybook', async () => {
  const res = await fetch(`${base}/`)
  assert.equal(res.status, 200)
  assert.match(await res.text(), /Storybook/)
})

test('image-serves-story-frame', async () => {
  const res = await fetch(`${base}/iframe.html?id=components-button--primary`, { redirect: 'manual' })
  assert.equal(res.status, 200)
  assert.match(res.headers.get('content-type'), /text\/html/)
})

test('image-serves-version', async () => {
  const res = await fetch(`${base}/version.txt`)
  assert.equal(res.status, 200)
  assert.equal((await res.text()).trim(), expectedVersion)
})

test('image-returns-404-for-missing-path', async () => {
  assert.equal((await fetch(`${base}/does-not-exist`)).status, 404)
})
