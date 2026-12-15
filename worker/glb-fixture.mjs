/** Shared programmatically-built GLB 2.0 fixture (triangle mesh, embedded
 *  buffer, no external URIs) for runtime acceptance tests. Building the
 *  fixture in code avoids tracking binary files in the repository. */
export function makeGlbFixture() {
  const positions = new Float32Array([-1, -1, 0, 1, -1, 0, 0, 1, 0]);
  const binData = new Uint8Array(positions.buffer);
  const json = {
    asset: { version: "2.0", generator: "edu3d-fixture" },
    scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, mode: 4, material: 0 }] }],
    materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.2, 0.6, 0.9, 1], metallicFactor: 0, roughnessFactor: 0.5 } }],
    buffers: [{ byteLength: binData.length }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: binData.length, target: 34962 }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: "VEC3", min: [-1, -1, 0], max: [1, 1, 0] }]
  };
  let jsonBytes = new TextEncoder().encode(JSON.stringify(json));
  const jsonPad = (4 - (jsonBytes.length % 4)) % 4;
  jsonBytes = Buffer.concat([jsonBytes, Buffer.alloc(jsonPad, 0x20)]);
  const binPad = (4 - (binData.length % 4)) % 4;
  const binPadded = Buffer.concat([Buffer.from(binData), Buffer.alloc(binPad, 0)]);
  const total = 12 + 8 + jsonBytes.length + 8 + binPadded.length;
  const out = Buffer.alloc(total);
  const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
  view.setUint32(0, 0x46546c67, true); view.setUint32(4, 2, true); view.setUint32(8, total, true);
  view.setUint32(12, jsonBytes.length, true); view.setUint32(16, 0x4e4f534a, true);
  out.set(jsonBytes, 20);
  const binHeader = 20 + jsonBytes.length;
  view.setUint32(binHeader, binPadded.length, true); view.setUint32(binHeader + 4, 0x004e4942, true);
  out.set(binPadded, binHeader + 8);
  return out;
}
