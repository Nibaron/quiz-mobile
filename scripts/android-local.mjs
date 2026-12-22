/**
 * Runs the Android app against a backend on this PC, using .env.local.
 * "adb reverse" makes the phone's localhost point to this PC, so the same
 * address works on an emulator and on a phone connected by USB.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const file = '.env.local';
if (!fs.existsSync(file)) {
  console.error(`${file} is missing: copy .env.local.example first`);
  process.exit(1);
}
const url = /^API_URL=(.+)$/m.exec(fs.readFileSync(file, 'utf8'))?.[1].trim();
const { hostname, port } = new URL(url);
const run = (command, args) =>
  spawnSync(command, args, {
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, ENVFILE: file },
  }).status ?? 1;

if (hostname === 'localhost' && run('adb', ['reverse', `tcp:${port}`, `tcp:${port}`])) {
  console.warn('adb reverse failed: is a phone or emulator connected?');
}
process.exit(run('npx', [
    'react-native',
    'run-android',
    '--active-arch-only',
    ...process.argv.slice(2),
  ]));
