import fs from 'fs';
import path from 'path';

import environments from '../config/environments.json';

export function env(name: string): string {
  const value = process.env[name];
  if (value === undefined)
    throw new Error(`Missing required env variable read from config with name: ${name}`);
  return value;
}

export const DEFAULT_ENV = 'at23';

/**
 * The environment the tests run against. Set as a shell variable by the
 * `env:<ENV>` scripts in package.json — not read from any .env file — so it is
 * undefined when tests are started some other way (IDE extension, plain
 * `npx playwright test`). Falls back to the default instead of throwing.
 */
export function currentEnv(): string {
  return (process.env.environment ?? DEFAULT_ENV).toLowerCase();
}

/** Environments the tests can run against, keyed by name (at22, at23, tt02). */
export const ENVIRONMENTS: Record<string, Record<string, string>> = environments;

type Values = Record<string, unknown>;

/**
 * Loads everything for an environment into process.env:
 *   1. Non-secret values (URLs) from config/environments.json, plus ENV_NAME
 *   2. Secrets: `shared`, then the environment's own block, from
 *      config/secrets.json locally (git-ignored, see secrets.example.json) or the
 *      PLAYWRIGHT_SECRETS variable in CI (the GitHub secret holding the same JSON).
 *
 * Object values (JWKs) are stored as JSON strings.
 * Shared by playwright.config.ts and the standalone Tenor CLIs (run via tsx).
 */
export function loadEnv(envName: string): void {
  const config = ENVIRONMENTS[envName];
  if (!config) {
    throw new Error(
      `Unknown environment "${envName}". Valid: ${Object.keys(ENVIRONMENTS).join(', ')}`,
    );
  }
  const secrets = readSecrets();
  Object.assign(process.env, config, toEnv(secrets.shared), toEnv(secrets[envName]), {
    ENV_NAME: envName,
  });
}

function readSecrets(): Record<string, Values | undefined> {
  const file = path.join(__dirname, '..', 'config', 'secrets.json');
  const json =
    process.env.PLAYWRIGHT_SECRETS ?? (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '{}');
  return JSON.parse(json) as Record<string, Values | undefined>;
}

function toEnv(values: Values = {}): Record<string, string> {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      typeof value === 'string' ? value : JSON.stringify(value),
    ]),
  );
}

/**
 * Picks a random element from an array
 */
export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Fills the {{poa_object}} placeholder in a localization string,
 * e.g. "Gi fullmakt for {{poa_object}}" -> "Gi fullmakt for Veitransport".
 */
export function withPoaObject(template: string, poaObject: string): string {
  return template.replace('{{poa_object}}', poaObject);
}

/**
 * Fills the {{customerName}} placeholder in a localization string,
 * e.g. "Legg til {{customerName}} i systemtilgang" -> "Legg til Ola i systemtilgang".
 */
export function withCustomerName(template: string, customerName: string): string {
  return template.replace('{{customerName}}', customerName);
}

/**
 * Adds time to the current UTC date and returns ISO string
 */
export function addTimeToNowUtc(opts: {
  minutes?: number;
  seconds?: number;
  days?: number;
  years?: number;
}): string {
  const now = new Date();
  if (opts.minutes) now.setUTCMinutes(now.getUTCMinutes() + opts.minutes);
  if (opts.seconds) now.setUTCSeconds(now.getUTCSeconds() + opts.seconds);
  if (opts.days) now.setUTCDate(now.getUTCDate() + opts.days);
  if (opts.years) now.setUTCFullYear(now.getUTCFullYear() + opts.years);
  return now.toISOString();
}

/**
 * Converts ISO/UTC string to date format (DD.MM.YYYY HH:MM)
 */
export function formatUiDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('no-NO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
