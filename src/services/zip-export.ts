const encoder = new TextEncoder()

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function write16(view: DataView, offset: number, value: number): void { view.setUint16(offset, value, true) }
function write32(view: DataView, offset: number, value: number): void { view.setUint32(offset, value >>> 0, true) }

function dosDateTime(date: Date): { time: number; day: number } {
  const year = Math.max(1980, date.getFullYear())
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
    day: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
  }
}

/** Create a standards-compliant ZIP using STORE compression, without runtime dependencies. */
export function createStoredZip(files: Record<string, string>, date = new Date()): Uint8Array {
  const names = Object.keys(files).sort()
  if (!names.length) throw new Error("ZIP harus berisi minimal satu file.")
  if (names.length > 500) throw new Error("Paket terlalu besar: maksimal 500 file.")
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  const stamp = dosDateTime(date)
  let localOffset = 0

  for (const name of names) {
    if (!name || name.startsWith("/") || name.split("/").some(part => !part || part === "." || part === "..") || name.includes("\\")) {
      throw new Error("Path file ZIP tidak aman.")
    }
    const nameBytes = encoder.encode(name)
    const content = encoder.encode(files[name])
    if (nameBytes.length > 0xffff || content.length > 0xffffffff) throw new Error("File ZIP melewati batas format.")
    const crc = crc32(content)
    const local = new Uint8Array(30 + nameBytes.length + content.length)
    const localView = new DataView(local.buffer)
    write32(localView, 0, 0x04034b50)
    write16(localView, 4, 20)
    write16(localView, 6, 0x0800)
    write16(localView, 8, 0)
    write16(localView, 10, stamp.time)
    write16(localView, 12, stamp.day)
    write32(localView, 14, crc)
    write32(localView, 18, content.length)
    write32(localView, 22, content.length)
    write16(localView, 26, nameBytes.length)
    write16(localView, 28, 0)
    local.set(nameBytes, 30)
    local.set(content, 30 + nameBytes.length)
    localParts.push(local)

    const central = new Uint8Array(46 + nameBytes.length)
    const centralView = new DataView(central.buffer)
    write32(centralView, 0, 0x02014b50)
    write16(centralView, 4, 20)
    write16(centralView, 6, 20)
    write16(centralView, 8, 0x0800)
    write16(centralView, 10, 0)
    write16(centralView, 12, stamp.time)
    write16(centralView, 14, stamp.day)
    write32(centralView, 16, crc)
    write32(centralView, 20, content.length)
    write32(centralView, 24, content.length)
    write16(centralView, 28, nameBytes.length)
    write16(centralView, 30, 0)
    write16(centralView, 32, 0)
    write16(centralView, 34, 0)
    write16(centralView, 36, 0)
    write32(centralView, 38, 0)
    write32(centralView, 42, localOffset)
    central.set(nameBytes, 46)
    centralParts.push(central)
    localOffset += local.length
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0)
  const end = new Uint8Array(22)
  const endView = new DataView(end.buffer)
  write32(endView, 0, 0x06054b50)
  write16(endView, 4, 0)
  write16(endView, 6, 0)
  write16(endView, 8, names.length)
  write16(endView, 10, names.length)
  write32(endView, 12, centralSize)
  write32(endView, 16, localOffset)
  write16(endView, 20, 0)

  const output = new Uint8Array(localOffset + centralSize + end.length)
  let cursor = 0
  for (const part of localParts) { output.set(part, cursor); cursor += part.length }
  for (const part of centralParts) { output.set(part, cursor); cursor += part.length }
  output.set(end, cursor)
  return output
}
