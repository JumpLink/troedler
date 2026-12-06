/**
 * Where troedler keeps things.
 *
 * One promise: **nothing is ever written inside the repository.** The index
 * holds other people's classified ads — titles, towns, free text — and this
 * repo is public. `.gitignore` is the second line of defence; not writing here
 * is the first, and it lives in this file.
 *
 * **The directory name is the build profile's** (`troedler`, or `troedler-devel` for
 * `gjsify build --profile development`, `build-profile.ts`); a trailing `name` argument lets a test say
 * which build it is.
 *
 * Every function takes `env` as a parameter rather than reading `process.env`
 * directly. That is what makes them testable, and it is why the tests can
 * prove the XDG fallbacks without touching a real home directory.
 */

import { homedir } from 'node:os';
import { join } from 'node:path';

import { DIR_NAME_NOW } from './build-profile.ts';

type Env = Record<string, string | undefined>;

function xdg(env: Env, variable: string, fallback: string[]): string {
  const explicit = env[variable]?.trim();
  return explicit && explicit.startsWith('/') ? explicit : join(homedir(), ...fallback);
}

export function dataDir(env: Env = process.env, name: string = DIR_NAME_NOW): string {
  return env.TROEDLER_DATA_DIR?.trim() || join(xdg(env, 'XDG_DATA_HOME', ['.local', 'share']), name);
}

export function configDir(env: Env = process.env, name: string = DIR_NAME_NOW): string {
  return env.TROEDLER_CONFIG_DIR?.trim() || join(xdg(env, 'XDG_CONFIG_HOME', ['.config']), name);
}

export function cacheDir(env: Env = process.env, name: string = DIR_NAME_NOW): string {
  return env.TROEDLER_CACHE_DIR?.trim() || join(xdg(env, 'XDG_CACHE_HOME', ['.cache']), name);
}

export function configPath(env: Env = process.env, name: string = DIR_NAME_NOW): string {
  return env.TROEDLER_CONFIG?.trim() || join(configDir(env, name), 'config.json');
}

/**
 * Path of the SQLite database.
 *
 * The `.db` suffix is REQUIRED, not conventional. gjsify's `node:sqlite` is a
 * libgda wrapper and libgda appends `.db` to the database name it is given:
 * a file called `index.sqlite` lands on disk as `index.sqlite.db`, and the next
 * open creates `index.sqlite.db.db`. Newer gjsify strips a trailing `.db`
 * before handing the name over, which makes passing one the safe spelling in
 * both directions.
 */
export function dbPath(env: Env = process.env, name: string = DIR_NAME_NOW): string {
  const explicit = env.TROEDLER_DB_PATH?.trim();
  if (explicit) return explicit.endsWith('.db') ? explicit : `${explicit}.db`;
  return join(dataDir(env, name), 'index.db');
}
