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
  const year = Math.max(1980, Math.min(2107, date.getFullYear()))
  return { time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2), day: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate() }
}

/** Create a standards-compliant ZIP archive using STORE compression and no third-party runtime dependency. */
export function createStoredZip(files: Record<string, string | Uint8Array>, date = new Date()): Uint8Array {
  const names = Object.keys(files).sort()
  if (!names.length) throw new Error("ZIP harus berisi minimal satu file.")
  if (names.length > 500) throw new Error("Paket terlalu besar: maksimal 500 file.")
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  const stamp = dosDateTime(date)
  let localOffset = 0
  let totalContentBytes = 0
  for (const name of names) {
    if (!name || name.startsWith("/") || name.split("/").some(part => !part || part === "." || part === "..") || name.includes("\\")) throw new Error("Path file ZIP tidak aman.")
    const nameBytes = encoder.encode(name)
    const value = files[name]
    const content = typeof value === "string" ? encoder.encode(value) : new Uint8Array(value)
    totalContentBytes += content.length
    if (totalContentBytes > 50 * 1024 * 1024) throw new Error("Paket website melewati batas 50 MiB.")
    if (nameBytes.length > 0xffff || content.length > 0xffffffff) throw new Error("File ZIP melewati batas format.")
    const crc = crc32(content)
    const local = new Uint8Array(30 + nameBytes.length + content.length)
    const lv = new DataView(local.buffer)
    write32(lv,0,0x04034b50); write16(lv,4,20); write16(lv,6,0x0800); write16(lv,8,0); write16(lv,10,stamp.time); write16(lv,12,stamp.day)
    write32(lv,14,crc); write32(lv,18,content.length); write32(lv,22,content.length); write16(lv,26,nameBytes.length); write16(lv,28,0)
    local.set(nameBytes,30); local.set(content,30+nameBytes.length); localParts.push(local)
    const central = new Uint8Array(46 + nameBytes.length)
    const cv = new DataView(central.buffer)
    write32(cv,0,0x02014b50); write16(cv,4,20); write16(cv,6,20); write16(cv,8,0x0800); write16(cv,10,0); write16(cv,12,stamp.time); write16(cv,14,stamp.day)
    write32(cv,16,crc); write32(cv,20,content.length); write32(cv,24,content.length); write16(cv,28,nameBytes.length); write16(cv,30,0); write16(cv,32,0); write16(cv,34,0); write16(cv,36,0); write32(cv,38,0); write32(cv,42,localOffset)
    central.set(nameBytes,46); centralParts.push(central); localOffset += local.length
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0)
  const end = new Uint8Array(22); const ev = new DataView(end.buffer)
  write32(ev,0,0x06054b50); write16(ev,4,0); write16(ev,6,0); write16(ev,8,names.length); write16(ev,10,names.length); write32(ev,12,centralSize); write32(ev,16,localOffset); write16(ev,20,0)
  const output = new Uint8Array(localOffset + centralSize + end.length)
  let cursor = 0
  for (const part of localParts) { output.set(part,cursor); cursor += part.length }
  for (const part of centralParts) { output.set(part,cursor); cursor += part.length }
  output.set(end,cursor)
  return output
}
