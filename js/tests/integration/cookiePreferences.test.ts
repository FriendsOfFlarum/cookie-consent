import { jest, describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { createRequire } from 'module';
import mq from 'mithril-query';

const CC = createRequire(import.meta.url)('vanilla-cookieconsent') as typeof import('vanilla-cookieconsent');

// The UMD bundle has no named exports under native ESM, so hand them over.
jest.unstable_mockModule('vanilla-cookieconsent', () => ({ ...CC, __esModule: true }));

const NECESSARY = { enabled: true, readOnly: true };
const ANALYTICS = { enabled: false, readOnly: false };

const dialogOpen = () => document.documentElement.classList.contains('show--preferences');

/** Clicks a link added after the forum has booted. Returns whether the browser was left to follow it. */
function clickLate(html: string): boolean {
  const container = document.createElement('div');
  container.innerHTML = html;
  document.body.append(container);

  const followed = container.querySelector('[data-click]')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  container.remove();

  return followed;
}

const button = (modal: 'cm' | 'pm', role: string) => document.querySelector<HTMLElement>(`#cc-main .${modal} [data-role="${role}"]`)!;

/**
 * Boots the extension against the real library. `resetModules()` re-creates
 * core's `app`, so everything is imported after it.
 */
async function bootExtension(categories: Record<string, unknown>, baseUrl = 'http://localhost') {
  const { default: bootstrapForum } = await import('@flarum/jest-config/src/bootstrap/forum');

  bootstrapForum({
    resources: [{ type: 'forums', id: '1', attributes: { baseUrl, 'fof-cookie-consent.categories': categories } }],
  });

  await import('../../src/forum/index');
  const { default: cookiePreferences } = await import('../../src/forum/utils/cookiePreferences');

  app.boot();
  await Promise.resolve();

  return cookiePreferences;
}

describe('cookiePreferences', () => {
  let addListener: jest.SpiedFunction<typeof document.addEventListener>;

  beforeEach(() => {
    jest.resetModules();
    CC.reset(true);
    addListener = jest.spyOn(document, 'addEventListener');
  });

  // The document outlives each boot, and would keep the listeners of earlier ones.
  afterEach(() => {
    addListener.mock.calls.forEach(([type, listener, options]) => document.removeEventListener(type, listener, options));
    addListener.mockRestore();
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

  it('offers only a way to close the dialog when there is nothing to choose', async () => {
    const cookiePreferences = await bootExtension({ necessary: NECESSARY });

    cookiePreferences.open();

    expect(document.querySelector('#cc-main .pm__btn')).toBeNull();
    expect(document.querySelector('#cc-main .pm__body')!.textContent).toContain('preferences.description_no_choices');

    document.querySelector<HTMLElement>('#cc-main .pm__close-btn')!.click();

    expect(dialogOpen()).toBe(false);
    expect(CC.validConsent()).toBe(false);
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

  it.each([
    ['a link to the hash', '<a href="#cookie-settings" data-click>Cookies</a>'],
    ['an element inside the link', '<a href="#cookie-settings"><i data-click></i></a>'],
    ['a link with the forum address', '<a href="http://localhost/#cookie-settings" target="_blank" data-click>Cookies</a>'],
    ['a data-cc link with no address', '<a data-cc="show-preferencesModal" data-click>Cookies</a>'],
    ['a data-cc element', '<a href="#" data-cc="show-preferencesModal" data-click>Cookies</a>'],
  ])('opens from %s, whenever it was added', async (_, html) => {
    await bootExtension({ necessary: NECESSARY });

    expect(clickLate(html)).toBe(false);
    expect(dialogOpen()).toBe(true);
  });

  it.each([
    ['other hashes', '<a href="#cookies" data-click>Cookies</a>'],
    ['hashes that only end the same', '<a href="#about#cookie-settings" data-click>Cookies</a>'],
    ['the same hash on another page', '<a href="/p/1-privacy#cookie-settings" data-click>Cookies</a>'],
    ['the same hash on another site', '<a href="https://example.com/#cookie-settings" data-click>Cookies</a>'],
  ])('leaves %s alone', async (_, html) => {
    await bootExtension({ necessary: NECESSARY });

    expect(clickLate(html)).toBe(true);
    expect(dialogOpen()).toBe(false);
  });

  it("opens from a link to the forum's address on any page, but not the site's around it", async () => {
    window.history.replaceState(null, '', '/forum/d/1');
    await bootExtension({ necessary: NECESSARY }, 'http://localhost/forum');

    expect(clickLate('<a href="/#cookie-settings" data-click>Cookies</a>')).toBe(true);
    expect(dialogOpen()).toBe(false);

    expect(clickLate('<a href="/forum#cookie-settings" data-click>Cookies</a>')).toBe(false);
    expect(dialogOpen()).toBe(true);

    window.history.replaceState(null, '', '/');
  });

  it('closes the phone drawer, which would keep the focus', async () => {
    await bootExtension({ necessary: NECESSARY });
    const hide = jest.spyOn(app.drawer, 'hide');

    clickLate('<a href="#cookie-settings" data-click>Cookies</a>');

    expect(hide).toHaveBeenCalled();
  });

  it("opens before Flarum's own links navigate", async () => {
    await bootExtension({ necessary: NECESSARY });
    const { default: Link } = await import('flarum/common/components/Link');
    // Core sets this when it mounts, which the Jest setup skips.
    const { prefix } = m.route;
    m.route.prefix = '';
    const navigate = jest.spyOn(m.route, 'set').mockImplementation(() => {});

    const container = document.createElement('div');
    document.body.append(container);
    m.render(container, m(Link, { href: '#cookie-settings' }, 'Cookies'));
    container.querySelector('a')!.click();

    expect(navigate).not.toHaveBeenCalled();
    expect(dialogOpen()).toBe(true);

    navigate.mockRestore();
    m.route.prefix = prefix;
    container.remove();
  });

  it('offers a section in the user settings, even when there is nothing to choose', async () => {
    await bootExtension({ necessary: NECESSARY });
    const { default: SettingsPage } = await import('flarum/forum/components/SettingsPage');
    // Webpack does this when the page's chunk loads, which is what runs the extender.
    flarum.reg.add('core', 'forum/components/SettingsPage', SettingsPage);
    const { default: User } = await import('flarum/common/models/User');

    const page = new SettingsPage();
    page.user = new User({ attributes: { preferences: {} } });

    const items = page.settingsItems();
    expect(items.has('cookies')).toBe(true);

    const keys = items.toArray().map((item) => item.itemName);
    expect(keys.indexOf('cookies')).toBe(keys.indexOf('privacy') + 1);

    const section = mq({ view: () => items.get('cookies') });
    expect(section).toContainRaw('fof-cookie-consent.forum.settings.heading');
    expect(section).toContainRaw('fof-cookie-consent.forum.settings.description');

    section.click('button');
    expect(dialogOpen()).toBe(true);
  });
});
