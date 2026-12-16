import test from 'node:test'
import assert from 'node:assert/strict'
import { createStoredZip } from './zip-export.ts'

function unzipStored(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const endOffset = bytes.length - 22
  assert.equal(view.getUint32(endOffset, true), 0x06054b50)
  const count = view.getUint16(endOffset + 10, true)
  let cursor = view.getUint32(endOffset + 16, true)
  const decoder = new TextDecoder()
  const files = {}
  for (let index = 0; index < count; index += 1) {
    assert.equal(view.getUint32(cursor, true), 0x02014b50)
    const nameLength = view.getUint16(cursor + 28, true)
    const extraLength = view.getUint16(cursor + 30, true)
    const commentLength = view.getUint16(cursor + 32, true)
    const localOffset = view.getUint32(cursor + 42, true)
    const name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength))
    assert.equal(view.getUint32(localOffset, true), 0x04034b50)
    const localNameLength = view.getUint16(localOffset + 26, true)
    const localExtraLength = view.getUint16(localOffset + 28, true)
    const contentLength = view.getUint32(localOffset + 22, true)
    const contentStart = localOffset + 30 + localNameLength + localExtraLength
    files[name] = decoder.decode(bytes.subarray(contentStart, contentStart + contentLength))
    cursor += 46 + nameLength + extraLength + commentLength
  }
  return files
}

test('creates a standards-readable ZIP and preserves every exported file', () => {
  const input = { 'index.html': '<h1>Home</h1>', 'about/index.html': '<h1>About</h1>', 'README.txt': 'Open index.html' }
  const bytes = createStoredZip(input, new Date('2026-12-13T00:00:00.000Z'))
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  assert.equal(view.getUint32(0, true), 0x04034b50)
  assert.equal(view.getUint32(bytes.length - 22, true), 0x06054b50)
  assert.deepEqual(unzipStored(bytes), input)
})

test('rejects unsafe paths, empty archives, and oversized packages', () => {
  assert.throws(() => createStoredZip({ '../secret.txt': 'x' }), /tidak aman/)
  assert.throws(() => createStoredZip({}), /minimal satu file/)
  assert.throws(() => createStoredZip({ 'large.txt': 'x'.repeat(50 * 1024 * 1024 + 1) }), /50 MiB/)
})

test('preserves binary asset bytes without text encoding', () => {
  const binary = new Uint8Array([0, 255, 1, 128, 13, 10, 42])
  const archive = createStoredZip({ 'assets/model.glb': binary }, new Date('2026-12-13T00:00:00.000Z'))
  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength)
  assert.equal(view.getUint32(0, true), 0x04034b50)
  const nameLength = view.getUint16(26, true)
  const extraLength = view.getUint16(28, true)
  const contentLength = view.getUint32(22, true)
  const contentStart = 30 + nameLength + extraLength
  assert.equal(contentLength, binary.length)
  assert.deepEqual(archive.subarray(contentStart, contentStart + contentLength), binary)
})


test('rejects absolute, nested traversal, backslash, and empty path segments', () => {
  for (const path of ['/etc/passwd', 'assets/../../secret', 'assets\\\\..\\\\secret', 'assets//model.glb', './index.html']) {
    assert.throws(() => createStoredZip({ [path]: 'x' }), /tidak aman/)
  }
})

test('enforces archive entry-count limits before writing ZIP structures', () => {
  const files = Object.fromEntries(Array.from({ length: 501 }, (_, index) => [`file-${index}.txt`, 'x']))
  assert.throws(() => createStoredZip(files), /maksimal 500 file/)
})
