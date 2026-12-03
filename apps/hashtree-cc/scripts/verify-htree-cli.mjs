import { spawnSync } from 'node:child_process';

const minimum = [0, 2, 142];
const command = process.env.HTREE_BIN || 'htree';
const result = spawnSync(command, ['--version'], { encoding: 'utf8' });

if (result.error) {
  throw new Error(`Unable to run ${command}: ${result.error.message}`);
}
if (result.status !== 0) {
  throw new Error(`${command} --version failed with exit code ${result.status ?? 1}`);
}
const version = result.stdout.trim();
const parts = /^htree (\d+)\.(\d+)\.(\d+)$/.exec(version)?.slice(1).map(Number);
const atLeastMinimum = parts && parts.reduceRight(
  (rest, part, index) => part > minimum[index] || (part === minimum[index] && rest),
  true,
);
if (!atLeastMinimum) {
  throw new Error(`Quick Share releases require htree ${minimum.join('.')} or newer, got ${version}`);
}

console.log(`Verified Hashtree publisher ${version}`);
