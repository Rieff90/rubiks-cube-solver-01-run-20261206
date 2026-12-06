import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import min2phase from './min2phase.cjs';

const SOLVED = 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB';
const PROBES_PER_CUBE = 30000;
let initialized = false;

export function initialize() {
  if (!initialized) {
    min2phase.initFull();
    initialized = true;
  }
}

export function solveCube(facelets: string, probes = PROBES_PER_CUBE) {
  if (typeof facelets !== 'string' || !/^[URFDLB]{54}$/.test(facelets)) {
    throw new Error('Invalid cube facelets');
  }
  if (facelets === SOLVED) return '';
  if (!Number.isSafeInteger(probes) || probes < 0) throw new Error('Invalid probe budget');
  initialize();
  const search = new min2phase.Search();
  let result = search.solution(facelets, 22, Math.max(100, probes), probes, 0);
  if (result === 'Error 8') {
    result = new min2phase.Search().solution(facelets, 22, 100000, 0, 0);
  }
  if (typeof result !== 'string') throw new Error('Unexpected solver response');
  if (/^Error/.test(result)) throw new Error('Invalid cube or exhausted search: ' + result);
  return result.trim().split(/\s+/).filter(Boolean).join(' ');
}

function main() {
  const input = process.env.MAKEFUN_INPUT_DIR ?? '/input';
  const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  for (const id of readdirSync(input).sort()) {
    const facelets = readFileSync(join(input, id, 'cube.txt'), 'utf8').trim();
    const answer = solveCube(facelets);
    mkdirSync(join(output, id), { recursive: true });
    writeFileSync(join(output, id, 'solution.txt'), answer + '\n', { mode: 0o644 });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
