import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { appEnvKeys } from '@/src/config/env';

/** Names and values in an example file; a commented-out assignment counts. */
function readExample(file: string) {
  return new Map(
    Array.from(
      readFileSync(file, 'utf8').matchAll(
        /^(?:# )?([A-Z][A-Z0-9_]*)=["']?([^"'\n]*)/gm,
      ),
      (match) => [match[1], match[2]],
    ),
  );
}

/** Default of `${NAME:-default}` in docker-compose.yml. */
function readComposeDefaults() {
  return new Map(
    Array.from(
      readFileSync('docker-compose.yml', 'utf8').matchAll(
        /\$\{([A-Z0-9_]+):-([^}]*)\}/g,
      ),
      (match) => [match[1], match[2]],
    ),
  );
}

describe('example environment files', () => {
  it('names every variable the app reads in .env.example', () => {
    const example = readExample('.env.example');

    // Set by the runtime, not by an operator.
    const expected = appEnvKeys.filter((key) => key !== 'NODE_ENV');

    expect(expected.filter((key) => !example.has(key))).toEqual([]);
  });

  it.each(['.env.example', '.env.e2e.example'])(
    'matches the compose defaults in %s',
    (file) => {
      const example = readExample(file);

      for (const [key, value] of readComposeDefaults()) {
        if (example.has(key)) {
          expect([key, example.get(key)]).toEqual([key, value]);
        }
      }

      expect(new URL(example.get('DATABASE_URL')!).port).toBe(
        readComposeDefaults().get('POSTGRES_PORT'),
      );
    },
  );
});
