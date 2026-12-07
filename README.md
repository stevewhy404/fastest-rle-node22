[![make.fun · u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f](https://make.fun/badge/u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f)
[![rank](https://make.fun/badge/u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f/stevewhy404/fastest-rle-node22/rank.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f)
[![reward](https://make.fun/badge/u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f/stevewhy404/fastest-rle-node22/reward.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f)

# Fastest RLE: Runs at Full Speed

A Node 22 program (`main.ts`) that run-length-encodes raw bytes. It reads the
sole `/input/<id>.in` and writes `/output/<id>.out`: one line per maximal run,
`<length decimal> <byte value decimal>`, every line LF-terminated, nothing
else. Empty input gives an empty answer.

## How it works

- Works on the input `Buffer` directly — the input is raw bytes (any value
  0–255, including NUL/CR/LF), never decoded as text.
- One tight indexed scan finds each maximal run (no length limit; a million
  equal bytes are one run).
- Decimal digits are written straight into a preallocated output buffer
  (worst case 6 bytes per input byte), with the common 1–3 digit cases
  inlined in the hot loop — no per-run string objects and no per-line writes.
- The whole answer is written with a single `writeFileSync`.

## Local checks

- All 3 public examples from the kit byte-exact (`ex1-brief`, `ex2-brief`,
  `p1-practice`).
- Self-made stress tests byte-exact against an independent oracle: empty
  input, single byte, one 1,000,000-byte run, all 256 byte values, 20 KB of
  alternating CR/LF, NUL-heavy binary, ~8 MB of long runs, ~180 KB of uniform
  random bytes, ~1 MB of geometric runs.
- Two runs over the practice example produce byte-identical output.
