import { describe, it, expect, beforeEach } from '@jest/globals';
import { createRequire } from 'module';

const CC = createRequire(import.meta.url)('vanilla-cookieconsent') as typeof import('vanilla-cookieconsent');
import buildConfig from '../../src/forum/buildConfig';

const get = (key: string) => (({ layout: 'box', position: 'bottom right', equalWeightButtons: '1' }) as Record<string, string>)[key];

const strings: Record<string, string> = {
  'fof-cookie-consent.forum.banner.label': 'Cookie consent',
};

const trans = (key: string) => strings[key] ?? key;

describe('consent dialog accessibility', () => {
  beforeEach(() => {
    CC.reset(true);
  });

  // Lighthouse: elements with role="dialog" must have an accessible name (#62).
  it('gives the consent dialog an accessible name', async () => {
    await CC.run(buildConfig(get, trans));

    const dialog = document.querySelector('#cc-main .cm[role="dialog"]');

    expect(dialog).not.toBeNull();
    expect(dialog!.getAttribute('aria-label')).toBe('Cookie consent');
  });
});
