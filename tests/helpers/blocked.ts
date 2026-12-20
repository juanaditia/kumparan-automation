import { test } from '@playwright/test';

export function blocked(reason: string) {
  const info = test.info();
  info.annotations.push({ type: 'blocked', description: reason });
  console.log(`BLOCKED [${info.project.name}] ${info.title.split(' ')[0]} — ${reason}`);
  info.skip(true, `BLOCKED — ${reason}`);
}
