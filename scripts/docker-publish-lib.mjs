import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

function defaultExec(command, options = {}) {
  execSync(command, {
    cwd: options.cwd,
    stdio: 'inherit',
  });
}

function defaultExecQuiet(command, options = {}) {
  return execSync(command, {
    cwd: options.cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, value) {
  writeFileSync(filePath, JSON.stringify(value, null, 2) + '\n');
}

function run(exec, log, command, options) {
  log(`\n> ${command}`);
  exec(command, options);
}

export function bumpPatchVersion(version) {
  const parts = version.split('.');

  if (parts.length !== 3 || parts.some((part) => !/^\d+$/.test(part))) {
    throw new Error(`Expected a semver patch version like x.y.z, received "${version}".`);
  }

  const [major, minor, patch] = parts.map(Number);
  return `${major}.${minor}.${patch + 1}`;
}

export function publishDockerRelease({
  cwd = process.cwd(),
  image,
  exec = defaultExec,
  execQuiet = defaultExecQuiet,
  log = console.log,
} = {}) {
  if (!image) {
    throw new Error('Docker image name is required.');
  }

  const gitStatus = execQuiet('git status --short', { cwd });

  if (gitStatus.trim()) {
    throw new Error('Git working tree must be clean before publishing.');
  }

  const packageJsonPath = path.join(cwd, 'package.json');
  const packageLockPath = path.join(cwd, 'package-lock.json');
  const pkg = readJson(packageJsonPath);
  const previousVersion = String(pkg.version);
  const version = bumpPatchVersion(previousVersion);

  pkg.version = version;
  writeJson(packageJsonPath, pkg);

  const trackedFiles = ['package.json'];

  if (existsSync(packageLockPath)) {
    const lockfile = readJson(packageLockPath);

    lockfile.version = version;

    if (lockfile.packages?.['']) {
      lockfile.packages[''].version = version;
    }

    writeJson(packageLockPath, lockfile);
    trackedFiles.push('package-lock.json');
  }

  const gitTag = `v${version}`;
  const tags = ['latest', version];
  const tagFlags = tags.map((tag) => `-t ${image}:${tag}`).join(' ');

  log(`Version bumped: ${previousVersion} -> ${version}`);
  run(exec, log, `docker build ${tagFlags} .`, { cwd });
  run(exec, log, `git add ${trackedFiles.join(' ')}`, { cwd });
  run(exec, log, `git commit -m "chore(release): ${gitTag}"`, { cwd });
  run(exec, log, `git tag ${gitTag}`, { cwd });
  run(exec, log, 'git push origin HEAD', { cwd });
  run(exec, log, `git push origin ${gitTag}`, { cwd });

  for (const tag of tags) {
    run(exec, log, `docker push ${image}:${tag}`, { cwd });
  }

  log(`\nPublished: ${tags.map((tag) => `${image}:${tag}`).join(', ')}`);

  return {
    previousVersion,
    version,
    gitTag,
    tags,
  };
}
