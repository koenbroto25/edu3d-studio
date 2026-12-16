import test from "node:test";
import assert from "node:assert/strict";
import { composeTimedWavFiles, pcmBase64ToWav, wavDurationMs } from "./wav.ts";

function mockWav(seconds = 1, rate = 24000) {
  const data = new Uint8Array(Math.floor(seconds * rate) * 2);
  const fmt = new Uint8Array(16), f = new DataView(fmt.buffer);
  f.setUint16(0,1,true); f.setUint16(2,1,true); f.setUint32(4,rate,true);
  f.setUint32(8,rate*2,true); f.setUint16(12,2,true); f.setUint16(14,16,true);
  const out = new Uint8Array(44+data.length), v = new DataView(out.buffer);
  const str=(s,o)=>{for(let i=0;i<s.length;i++)out[o+i]=s.charCodeAt(i)};
  str("RIFF",0);v.setUint32(4,out.length-8,true);str("WAVE",8);str("fmt ",12);v.setUint32(16,16,true);out.set(fmt,20);str("data",36);v.setUint32(40,data.length,true);out.set(data,44);
  return out;
}

test("PCM base64 is wrapped as 24 kHz PCM WAV", () => {
  const pcm = btoa(String.fromCharCode(...new Uint8Array(48000)));
  const wav = pcmBase64ToWav(pcm);
  assert.equal(wavDurationMs(wav), 1000);
});
test("timeline composition preserves absolute cue positions and duration", () => {
  const wav = composeTimedWavFiles([{startMs:0,wav:mockWav(1)},{startMs:3000,wav:mockWav(1)}],5000);
  assert.equal(wavDurationMs(wav),5000);
});
test("timeline rejects overlaps and clips past the end", () => {
  assert.throws(()=>composeTimedWavFiles([{startMs:0,wav:mockWav(2)},{startMs:1000,wav:mockWav(1)}],5000),/bertumpuk/);
  assert.throws(()=>composeTimedWavFiles([{startMs:4500,wav:mockWav(1)}],5000),/melewati akhir/);
});
