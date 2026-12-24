import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const GITHUB: string = join(import.meta.dirname, '..', '.github');
const FOLDER: string = join(GITHUB, 'workflows');
const FILES: string[] = readdirSync(FOLDER);
const RELEASE: string = 'on-merge-main-deploy-npmjs.yml';

function readLines(file: string): string[] {
  return readFileSync(join(FOLDER, file), 'utf8').split(/\r?\n/);
}

/** Finds the workflows that start on an event, such as `pull_request`. */
function startedBy(event: string): string[] {
  return FILES.filter((file: string): boolean =>
    readLines(file).includes(`  ${event}:`),
  );
}

/** Splits the jobs of a workflow into the lines of each one. */
function readJobs(file: string): string[][] {
  const lines: string[] = readLines(file);
  const jobs: string[][] = [];

  for (const line of lines.slice(lines.indexOf('jobs:') + 1)) {
    if (/^ {2}\w+:$/.test(line)) {
      jobs.push([]);
    }
    jobs.at(-1)?.push(line);
  }

  return jobs;
}

describe('GitHub workflows', (): void => {
  it.each(FILES)(
    'pins every action in %s to a commit',
    (file: string): void => {
      const loose: string[] = readLines(file)
        .filter((line: string): boolean => /\buses:/.test(line))
        .filter(
          (line: string): boolean =>
            !/uses: (?:\.\/\S+|[\w./-]+@[\da-f]{40} # v\d+\.\d+\.\d+)$/.test(
              line,
            ),
        );

      expect(loose).toEqual([]);
    },
  );

  it.each(FILES)('starts %s with read access only', (file: string): void => {
    const lines: string[] = readLines(file);
    const start: number = lines.indexOf('permissions:');

    expect(lines.slice(start, start + 3)).toEqual([
      'permissions:',
      '  contents: read',
      '',
    ]);
  });

  it.each(FILES)(
    'gives no secrets to outside code in %s',
    (file: string): void => {
      expect(readLines(file).join('\n')).not.toMatch(
        /pull_request_target|workflow_run|secrets\./,
      );
    },
  );

  it.each(FILES)('limits the time of every job in %s', (file: string): void => {
    const jobs: string[][] = readJobs(file);
    const unlimited: string[][] = jobs.filter(
      (job: string[]): boolean =>
        !job.some((line: string): boolean =>
          /^ {4}timeout-minutes: \d+$/.test(line),
        ),
    );

    expect(jobs).not.toEqual([]);
    expect(unlimited).toEqual([]);
  });

  it.each(startedBy('pull_request'))(
    'cancels the old run of %s after a new push',
    (file: string): void => {
      const lines: string[] = readLines(file);
      const start: number = lines.indexOf('concurrency:');

      expect(lines[start + 1]).toMatch(
        /^ {2}group: \w+-\$\{\{ github\.event\.pull_request\.number \}\}$/,
      );
      expect(lines[start + 2]).toBe('  cancel-in-progress: true');
    },
  );

  it('starts only the release on a push, and never cancels it', (): void => {
    expect(startedBy('push')).toEqual([RELEASE]);
    expect(startedBy('schedule')).toEqual([]);
    expect(readLines(RELEASE)).toContain('  cancel-in-progress: false');
  });

  it('runs no checks in the release', (): void => {
    const commands: string[] = readLines(RELEASE)
      .map((line: string): string => line.trim())
      .filter((line: string): boolean => /^- (?:run|uses: \.)/.test(line));

    expect(startedBy('workflow_call')).toEqual([]);
    expect([...new Set<string>(commands)]).toEqual([
      '- run: npm ci',
      '- run: npm run build:package',
      '- run: npm publish ./dist/npm',
    ]);
  });

  it('skips Cypress for Dependabot unless the description asks', (): void => {
    const [job]: string[][] = readJobs('cypress.yml');
    const text: string | undefined = job?.join(' ').replace(/\s+/g, ' ');

    expect(text).toContain(
      "if: >- (github.event.pull_request.user.login != 'dependabot[bot]' && " +
        '!github.event.pull_request.draft) || ' +
        "contains(github.event.pull_request.body, '- [x] Run Cypress') runs-on:",
    );
  });
});

describe('Dependabot', (): void => {
  it('opens no pull requests for routine updates', (): void => {
    const lines: string[] = readFileSync(
      join(GITHUB, 'dependabot.yml'),
      'utf8',
    ).split(/\r?\n/);
    const entries: string[] = lines.filter((line: string): boolean =>
      line.startsWith('  - package-ecosystem: '),
    );
    const limits: string[] = lines.filter((line: string): boolean =>
      line.startsWith('    open-pull-requests-limit: '),
    );

    expect(limits).toEqual(
      entries.map((): string => '    open-pull-requests-limit: 0'),
    );
  });
});
