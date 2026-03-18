import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const IMAGE = 'mikuxice/fluxbt';

function run(cmd) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
const [major, minor, patch] = pkg.version.split('.').map(Number);
const newVersion = `${major}.${minor}.${patch + 1}`;
pkg.version = newVersion;
writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
console.log(`Version bumped: ${major}.${minor}.${patch} → ${newVersion}`);

const tags = ['latest', newVersion];

const tagFlags = tags.map((t) => `-t ${IMAGE}:${t}`).join(' ');

run(`docker build ${tagFlags} .`);

for (const t of tags) {
  run(`docker push ${IMAGE}:${t}`);
}

console.log(`\nPublished: ${tags.map((t) => `${IMAGE}:${t}`).join(', ')}`);
