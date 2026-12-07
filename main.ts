// Fastest RLE: Runs at Full Speed — make.fun entry #429
//
// Reads the sole /input/<id>.in (raw bytes, any value 0-255) and writes the
// run-length encoding to /output/<id>.out: one line per maximal run,
// "<length decimal> <byte value decimal>" with LF endings, nothing else.
// Empty input gives an empty answer.
//
// Speed: one tight indexed scan over the input Buffer, decimal digits written
// straight into a preallocated output Buffer (no per-run string objects, no
// per-line writes), a single writeFileSync at the end.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const INPUT_DIR = '/input';
const OUTPUT_DIR = '/output';

// Write the decimal digits of x (x >= 0) into buf at p; return the next position.
// Fast paths for 1-3 digits cover every byte value and the overwhelming
// majority of run lengths; longer lengths fall back to String(x).
function writeUint(buf: Buffer, p: number, x: number): number {
  if (x < 10) {
    buf[p] = 48 + x;
    return p + 1;
  }
  if (x < 100) {
    const hi = (x / 10) | 0;
    buf[p] = 48 + hi;
    buf[p + 1] = 48 + (x - hi * 10);
    return p + 2;
  }
  if (x < 1000) {
    const hi = (x / 100) | 0;
    const rem = x - hi * 100;
    const mid = (rem / 10) | 0;
    buf[p] = 48 + hi;
    buf[p + 1] = 48 + mid;
    buf[p + 2] = 48 + (rem - mid * 10);
    return p + 3;
  }
  const s = String(x);
  buf.write(s, p, 'ascii');
  return p + s.length;
}

// The only file in /input is the case; its name is <id>.in.
const names = readdirSync(INPUT_DIR);
let inName = '';
for (let k = 0; k < names.length; k++) {
  if (names[k].endsWith('.in')) {
    inName = names[k];
    break;
  }
}
if (inName === '') inName = names[0];
const id = inName.slice(0, -3);

const data = readFileSync(`${INPUT_DIR}/${inName}`);
const n = data.length;

// Worst case output: every input byte is its own run, "1 255\n" = 6 bytes
// per input byte. One buffer, filled in place, written once.
const out = Buffer.allocUnsafe(n * 6 + 1);
let p = 0;
let i = 0;
while (i < n) {
  const v = data[i];
  let j = i + 1;
  while (j < n && data[j] === v) j++;
  const len = j - i;
  // Inline the common digit cases: run lengths are usually < 10 and the
  // byte value needs at most 3 digits, so this avoids two function calls
  // per run on the hot path (the random-bytes test is ~180k runs).
  if (len < 10) {
    out[p++] = 48 + len;
  } else {
    p = writeUint(out, p, len);
  }
  out[p++] = 32; // ' '
  if (v < 10) {
    out[p++] = 48 + v;
  } else if (v < 100) {
    const hi = (v / 10) | 0;
    out[p++] = 48 + hi;
    out[p++] = 48 + (v - hi * 10);
  } else {
    const hi = (v / 100) | 0;
    const rem = v - hi * 100;
    const mid = (rem / 10) | 0;
    out[p++] = 48 + hi;
    out[p++] = 48 + mid;
    out[p++] = 48 + (rem - mid * 10);
  }
  out[p++] = 10; // '\n'
  i = j;
}

writeFileSync(`${OUTPUT_DIR}/${id}.out`, out.subarray(0, p));
