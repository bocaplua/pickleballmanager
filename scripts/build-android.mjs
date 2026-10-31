import { spawnSync } from 'node:child_process';
import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const android = fileURLToPath(new URL('../android/', import.meta.url));
const gradle = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
const result = spawnSync(gradle, ['--no-daemon', ':app:assembleDebug', ':app:lintDebug'], {
  cwd: android, stdio: 'inherit', shell: process.platform === 'win32'
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);
await mkdir(new URL('../releases/', import.meta.url), { recursive: true });
const target = `${root}releases/rally-android-debug.apk`;
await copyFile(`${android}app/build/outputs/apk/debug/app-debug.apk`, target);
const sha256 = createHash('sha256').update(await readFile(target)).digest('hex');
await writeFile(`${target}.sha256`, `${sha256}  rally-android-debug.apk\n`);
console.log(`\nAPK: ${target}\nSHA-256: ${sha256}`);
