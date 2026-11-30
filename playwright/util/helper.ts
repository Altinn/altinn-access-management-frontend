import path from 'path';

import dotenv from 'dotenv';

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

/**
 * Loads the config for an environment into process.env:
 *   1. URLs and other non-secret values from config/environments.json, plus ENV_NAME
 *   2. Secrets: in CI from the PLAYWRIGHT_ENV variable (the GitHub secret holding
 *      the whole .env file), locally from the git-ignored files
 *      .env -> .env.local -> .env.<env>.local, later files overriding earlier ones
 *      (and the JSON values, for local tweaks).
 * Shared by playwright.config.ts and the standalone Tenor CLIs (run via tsx).
 */
export function loadEnv(envName: string): void {
  const config = ENVIRONMENTS[envName];
  if (!config) {
    throw new Error(
      `Unknown environment "${envName}". Valid: ${Object.keys(ENVIRONMENTS).join(', ')}`,
    );
  }
  Object.assign(process.env, config, { ENV_NAME: envName });

  if (process.env.PLAYWRIGHT_ENV) {
    Object.assign(process.env, dotenv.parse(process.env.PLAYWRIGHT_ENV));
  }

  const configDir = path.join(__dirname, '..', 'config');
  dotenv.config({
    path: [
      path.join(configDir, '.env'),
      path.join(configDir, '.env.local'),
      path.join(configDir, `.env.${envName}.local`),
    ],
    override: true,
  });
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
