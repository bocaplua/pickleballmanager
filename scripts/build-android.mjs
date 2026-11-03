import { spawnSync } from 'node:child_process';
import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const android = fileURLToPath(new URL('../android/', import.meta.url));
const gradle = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
const release = process.argv.includes('--release');
const tasks = release ? [':app:assembleRelease', ':app:bundleRelease', ':app:lintRelease'] : [':app:assembleDebug', ':app:lintDebug'];
const result = spawnSync(gradle, ['--no-daemon', ...tasks], {
  cwd: android, stdio: 'inherit', shell: process.platform === 'win32'
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);
await mkdir(new URL('../releases/', import.meta.url), { recursive: true });
const variant = release ? 'release' : 'debug';
const outputs = [[`apk/${variant}/app-${variant}.apk`, `tourney-android-${variant}.apk`]];
if (release) outputs.push(['bundle/release/app-release.aab', 'tourney-android-release.aab']);
for (const [source, filename] of outputs) {
  const target = `${root}releases/${filename}`;
  await copyFile(`${android}app/build/outputs/${source}`, target);
  const sha256 = createHash('sha256').update(await readFile(target)).digest('hex');
  await writeFile(`${target}.sha256`, `${sha256}  ${filename}\n`);
  console.log(`\nArtifact: ${target}\nSHA-256: ${sha256}`);
}
