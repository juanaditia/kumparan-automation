import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { BrowserContext } from '@playwright/test';
import { isSiteOrigin } from './navigation';

export function statePath(project: string) {
  return resolve('playwright/.auth', project + '.json');
}

type State = Awaited<ReturnType<BrowserContext['storageState']>>;

export function readState(project: string): State | undefined {
  if (process.env.CI) return;
  try {
    const state: State = JSON.parse(readFileSync(statePath(project), 'utf8'));
    if (!Array.isArray(state.cookies) || !Array.isArray(state.origins)) return;
    const local = kumparanState(state);
    if (local.cookies.length || local.origins.length) return local;
  } catch {
    return;
  }
}

export function kumparanState(state: State) {
  return {
    cookies: state.cookies.filter(c => /(^|\.)kumparan\.com$/i.test(c.domain)),
    origins: state.origins.filter(o => isSiteOrigin(o.origin)),
  };
}

export async function saveState(context: BrowserContext, project: string) {
  const state = kumparanState(await context.storageState({ indexedDB: true }));
  if (!state.cookies.length && !state.origins.length) throw new Error('Storage Kumparan kosong.');
  const path = statePath(project);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(state), { mode: 0o600 });
}
