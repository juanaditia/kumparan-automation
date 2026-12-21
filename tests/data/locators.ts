import type { Locator, Page } from '@playwright/test';

type Selector = string | ((root: Page | Locator) => Locator);
type Registry = Record<string, Selector>;
const common: Registry = {
  ARTICLE_BODY: root => root.getByTestId('story-paragraph').filter({ hasText: /\S/ }).first(),
  NOT_FOUND: root => root.getByText('Maaf, halaman tidak ditemukan', { exact: true }),
  REACTION_OPTIONS: root => root.getByTestId('reaction-popup-container').getByRole('button'),
  REACTION_CLOSE: root => root.locator('body > div').filter({ has: root.getByTestId('reaction-popup-container') }),
  COMMENT_PANEL: 'qa:comment-modal',
  COMMENT_INPUT: root => root.getByTestId('input-comment').locator('textarea'),
  COMMENT_SUBMIT: 'qa:btn-send-comment',
  COMMENT_LOGIN: root => root.getByTestId('btn-save').filter({ hasText: 'Masuk' }),
  REPORT_FORM: root => root.getByTestId('radio-btn-option-report-0')
    .locator('xpath=ancestor::*[.//*[@data-qa-id="btn-report"] and .//*[@data-qa-id="btn-cancel"]][1]'),
  REPORT_REASONS: root => root.getByTestId(/^radio-btn-option-report-\d+$/),
  REPORT_SUBMIT: 'qa:btn-report',
  REPORT_CANCEL: 'qa:btn-cancel',
};
const mobile: Registry = {
  COMMENT_CLOSE: 'qa:modal-overlay-undefined',
};

const desktop: Registry = {
  COMMENT_CLOSE: 'qa:btn-close-modal',
  SHARE_FACEBOOK: root => root.getByText('Facebook', { exact: true }),
  SHARE_X: root => root.getByText('X', { exact: true }),
  REPORT_SPAM: root => root.getByLabel('Spam, Komersial, atau Iklan', { exact: true }),
  REPORT_OTHER: root => root.getByLabel('Lainnya', { exact: true }),
  REPORT_INPUT: root => root.getByPlaceholder('Tulis alasan anda...', { exact: true }),
};

const account = ['ACCOUNT_MENU'];
const menu = [...account, 'ACCOUNT_INFO'];
const reaction = ['REACTION_OPTIONS', 'REACTION_CLOSE'];
const comment = ['COMMENT_PANEL', 'COMMENT_INPUT', 'COMMENT_SUBMIT', 'COMMENT_CLOSE'];
const report = ['REPORT_FORM', 'REPORT_SUBMIT', 'REPORT_CANCEL'];

const required: Record<string, string[]> = {
  'setup-email': menu,
  TC01: menu,
  TC02: account,
  TC03: [...menu, 'LOGOUT'],
  TC04: [],
  TC05: [],
  TC06: [],
  TC07: ['ARTICLE_BODY'],
  TC08: account,
  TC09: ['NOT_FOUND'],
  TC10: [],
  TC11: account,
  TC12: [...account, 'SHARE_FACEBOOK', 'SHARE_X'],
  TC13: [...account, ...reaction],
  TC14: reaction,
  TC15: [...account, ...comment],
  TC16: [...comment, 'COMMENT_LOGIN'],
  TC17: [...account, ...comment],
  TC18: [...account, ...report, 'REPORT_TITLE', 'REPORT_SPAM'],
  TC19: [...report, 'REPORT_REASONS'],
  TC20: [...account, ...report, 'REPORT_OTHER', 'REPORT_INPUT', 'REPORT_COUNTER'],
};

export function selectors(isMobile: boolean) {
  return { ...common, ...(isMobile ? mobile : desktop) };
}

export function missingLocators(id: string, isMobile: boolean) {
  const registry = selectors(isMobile);
  return required[id].filter(key => !registry[key]);
}
