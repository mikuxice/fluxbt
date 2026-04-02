import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { publishDockerRelease } from '../../scripts/docker-publish-lib.mjs';

const tempDirs: string[] = [];

function writeJson(filePath: string, value: unknown) {
  writeFileSync(filePath, JSON.stringify(value, null, 2) + '\n');
}

function createTempProject(version = '0.1.1') {
  const cwd = mkdtempSync(path.join(tmpdir(), 'fluxbt-docker-publish-'));
  tempDirs.push(cwd);

  writeJson(path.join(cwd, 'package.json'), {
    name: 'fluxbt',
    version,
    private: true,
  });

  writeJson(path.join(cwd, 'package-lock.json'), {
    name: 'fluxbt',
    version,
    lockfileVersion: 3,
    requires: true,
    packages: {
      '': {
        name: 'fluxbt',
        version,
      },
    },
  });

  return cwd;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { force: true, recursive: true });
  }
});

describe('publishDockerRelease', () => {
  it('fails before mutating files when the git working tree is dirty', () => {
    const cwd = createTempProject();
    const exec = vi.fn();

    expect(() =>
      publishDockerRelease({
        cwd,
        image: 'mikuxice/fluxbt',
        exec,
        execQuiet: () => ' M package.json',
        log: () => undefined,
      }),
    ).toThrow(/working tree must be clean/i);

    const pkg = JSON.parse(readFileSync(path.join(cwd, 'package.json'), 'utf8'));
    const lock = JSON.parse(readFileSync(path.join(cwd, 'package-lock.json'), 'utf8'));

    expect(pkg.version).toBe('0.1.1');
    expect(lock.version).toBe('0.1.1');
    expect(lock.packages[''].version).toBe('0.1.1');
    expect(exec).not.toHaveBeenCalled();
  });

  it('bumps release metadata and runs git and docker commands in order', () => {
    const cwd = createTempProject();
    const commands: string[] = [];

    const result = publishDockerRelease({
      cwd,
      image: 'mikuxice/fluxbt',
      exec: (command) => {
        commands.push(command);
      },
      execQuiet: () => '',
      log: () => undefined,
    });

    const pkg = JSON.parse(readFileSync(path.join(cwd, 'package.json'), 'utf8'));
    const lock = JSON.parse(readFileSync(path.join(cwd, 'package-lock.json'), 'utf8'));

    expect(result).toEqual({
      previousVersion: '0.1.1',
      version: '0.1.2',
      gitTag: 'v0.1.2',
      tags: ['latest', '0.1.2'],
    });
    expect(pkg.version).toBe('0.1.2');
    expect(lock.version).toBe('0.1.2');
    expect(lock.packages[''].version).toBe('0.1.2');
    expect(commands).toEqual([
      'docker build -t mikuxice/fluxbt:latest -t mikuxice/fluxbt:0.1.2 .',
      'git add package.json package-lock.json',
      'git commit -m "chore(release): v0.1.2"',
      'git tag v0.1.2',
      'git push origin HEAD',
      'git push origin v0.1.2',
      'docker push mikuxice/fluxbt:latest',
      'docker push mikuxice/fluxbt:0.1.2',
    ]);
  });
});
