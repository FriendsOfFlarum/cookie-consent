import { describe, it, expect, beforeEach } from '@jest/globals';
import { createRequire } from 'module';

const CC = createRequire(import.meta.url)('vanilla-cookieconsent') as typeof import('vanilla-cookieconsent');
import buildConfig from '../../src/forum/buildConfig';

const get = (key: string) => (({ layout: 'box', position: 'bottom right', equalWeightButtons: '1' }) as Record<string, string>)[key];

const strings: Record<string, string> = {
  'fof-cookie-consent.forum.banner.label': 'Cookie consent',
};

const trans = (key: string) => strings[key] ?? key;

describe('consent banner accessibility', () => {
  beforeEach(() => {
    CC.reset(true);
  });

  // Without a visible title, assistive technology has only this name to announce (#62).
  it('gives the consent banner an accessible name', async () => {
    await CC.run(buildConfig(get, trans));

    const banner = document.querySelector('#cc-main .cm[role="region"]');

    expect(banner).not.toBeNull();
    expect(banner!.getAttribute('aria-label')).toBe('Cookie consent');
  });
});
