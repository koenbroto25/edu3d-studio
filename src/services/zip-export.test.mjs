import test from 'node:test'
import assert from 'node:assert/strict'
import { createStoredZip } from './zip-export.ts'

test('creates a readable ZIP archive with local and central directory headers', () => {
  const bytes = createStoredZip({ 'index.html': '<h1>Home</h1>', 'about/index.html': '<h1>About</h1>' }, new Date('2026-12-13T00:00:00.000Z'))
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  assert.equal(view.getUint32(0, true), 0x04034b50)
  assert.equal(view.getUint32(bytes.length - 22, true), 0x06054b50)
  const decoded = new TextDecoder().decode(bytes)
  assert.ok(decoded.includes('index.html'))
  assert.ok(decoded.includes('about/index.html'))
})

test('rejects unsafe paths and empty archives', () => {
  assert.throws(() => createStoredZip({ '../secret.txt': 'x' }), /tidak aman/)
  assert.throws(() => createStoredZip({}), /minimal satu file/)
})
