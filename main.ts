// The World on Sunday 6 December 2026 — entry program.
//
// Ships the poster image (poster.png) in this repository and writes it to
// $MAKEFUN_OUTPUT_DIR/entry.png. The program checks the file first: it must
// be a whole PNG, no larger than 1 MiB, exactly 1024 by 1024 pixels, with
// every chunk checksum valid and an IEND chunk at the end. Then it copies
// the bytes unchanged and re-hashes the copy to prove it matches.
// Node 22, standard library only; no network, no dependencies. The copy is
// byte-for-byte, so both graded runs write identical output.

import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576;
const WANT_WIDTH = 1024;
const WANT_HEIGHT = 1024;
const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set");
}

const repoDir = dirname(fileURLToPath(import.meta.url));
const source = join(repoDir, "poster.png");
const target = join(outDir, "entry.png");

const bytes = readFileSync(source);
if (bytes.length > MAX_BYTES) {
  throw new Error(`poster.png is ${bytes.length} bytes, over the 1 MiB limit`);
}
if (bytes.length < 8 || !bytes.subarray(0, 8).equals(SIGNATURE)) {
  throw new Error("poster.png is not a PNG file");
}

// CRC-32 (IEEE) lookup table, built once.
const table = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  table[n] = c >>> 0;
}
function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Walk the chunk list, checking each CRC and reading the IHDR dimensions.
let pos = 8;
let width = 0;
let height = 0;
let sawImageData = false;
let sawEnd = false;
while (pos + 8 <= bytes.length) {
  const len = bytes.readUInt32BE(pos);
  const type = bytes.toString("ascii", pos + 4, pos + 8);
  const dataEnd = pos + 8 + len;
  if (dataEnd + 4 > bytes.length) {
    throw new Error(`chunk ${type} runs past the end of the file`);
  }
  if (bytes.readUInt32BE(dataEnd) !== crc32(bytes.subarray(pos + 4, dataEnd))) {
    throw new Error(`chunk ${type} has a bad CRC`);
  }
  if (type === "IHDR") {
    if (len !== 13) throw new Error("IHDR chunk has the wrong length");
    width = bytes.readUInt32BE(pos + 8);
    height = bytes.readUInt32BE(pos + 12);
  }
  if (type === "IDAT") sawImageData = true;
  pos = dataEnd + 4;
  if (type === "IEND") {
    sawEnd = true;
    break;
  }
}
if (!sawEnd || pos !== bytes.length) {
  throw new Error("poster.png does not end cleanly at its IEND chunk");
}
if (!sawImageData) throw new Error("poster.png holds no image data");
if (width !== WANT_WIDTH || height !== WANT_HEIGHT) {
  throw new Error(`poster.png is ${width}x${height}, expected 1024x1024`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

const digest = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const copied = readFileSync(target);
if (digest(copied) !== digest(bytes)) {
  throw new Error("entry.png does not match poster.png after copying");
}
console.log(`wrote ${target} (${copied.length} bytes, sha256 ${digest(copied)})`);
