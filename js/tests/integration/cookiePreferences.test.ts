import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { createRequire } from 'module';
import mq from 'mithril-query';

const CC = createRequire(import.meta.url)('vanilla-cookieconsent') as typeof import('vanilla-cookieconsent');

// The UMD bundle has no named exports under native ESM, so hand them over.
jest.unstable_mockModule('vanilla-cookieconsent', () => ({ ...CC, __esModule: true }));

const NECESSARY = { enabled: true, readOnly: true };
const ANALYTICS = { enabled: false, readOnly: false };

const dialogOpen = () => document.documentElement.classList.contains('show--preferences');

const button = (modal: 'cm' | 'pm', role: string) => document.querySelector<HTMLElement>(`#cc-main .${modal} [data-role="${role}"]`)!;

/**
 * Boots the extension against the real library. `resetModules()` re-creates
 * core's `app`, so everything is imported after it.
 */
async function bootExtension(categories: Record<string, unknown>) {
  const { default: bootstrapForum } = await import('@flarum/jest-config/src/bootstrap/forum');

  bootstrapForum({
    resources: [{ type: 'forums', id: '1', attributes: { 'fof-cookie-consent.categories': categories } }],
  });

  await import('../../src/forum/index');
  const { default: cookiePreferences } = await import('../../src/forum/utils/cookiePreferences');

  app.boot();
  await Promise.resolve();

  return cookiePreferences;
}

describe('cookiePreferences', () => {
  beforeEach(() => {
    jest.resetModules();
    CC.reset(true);
  });

  it('has choices when a category can be declined', async () => {
    const cookiePreferences = await bootExtension({ necessary: NECESSARY, analytics: ANALYTICS });

    expect(cookiePreferences.hasChoices()).toBe(true);
  });

  it('has no choices when every category is always on', async () => {
    const cookiePreferences = await bootExtension({ necessary: NECESSARY, security: NECESSARY });

    expect(cookiePreferences.hasChoices()).toBe(false);
  });

  it('opens the dialog even when there is nothing to choose', async () => {
    const cookiePreferences = await bootExtension({ necessary: NECESSARY });

    cookiePreferences.open();

    expect(dialogOpen()).toBe(true);
  });

  it('reopens the dialog after the visitor has answered, on the saved choice', async () => {
    const cookiePreferences = await bootExtension({ necessary: NECESSARY, analytics: ANALYTICS });

    button('cm', 'all').click();

    expect(CC.acceptedCategory('analytics')).toBe(true);

    cookiePreferences.open();

    expect(dialogOpen()).toBe(true);
    expect(document.querySelector<HTMLInputElement>('#cc-main .section__toggle[value="analytics"]')!.checked).toBe(true);

    button('pm', 'necessary').click();

    expect(dialogOpen()).toBe(false);
    expect(CC.acceptedCategory('analytics')).toBe(false);
  });

  it('adds a footer link only when the setting is on', async () => {
    await bootExtension({ necessary: NECESSARY });
    const { default: Footer } = await import('flarum/forum/components/Footer');

    expect(mq(Footer)).not.toHaveElement('button');

    app.forum.pushAttributes({ 'fof-cookie-consent.footerLink': true });

    const footer = mq(Footer);
    expect(footer).toHaveElement('button[aria-haspopup="dialog"]');

    footer.click('button');

    expect(dialogOpen()).toBe(true);
  });
});
