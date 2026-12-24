import { describe, it, expect, beforeEach } from '@jest/globals';
import { createRequire } from 'module';

const CC = createRequire(import.meta.url)('vanilla-cookieconsent') as typeof import('vanilla-cookieconsent');
import buildConfig from '../../src/forum/buildConfig';

const categories = {
  necessary: { enabled: true, readOnly: true },
  analytics: { enabled: false, readOnly: false },
};

describe('scripts held by ScriptGate', () => {
  beforeEach(() => {
    CC.reset(true);
    // The markup ScriptGate.php writes; jsdom runs neither script.
    document.head.innerHTML = `
      <script id="module" type="text/plain" data-category="analytics" data-type="module"></script>
      <script id="classic" type="text/plain" data-category="analytics"></script>`;
  });

  const typeOf = (id: string) => document.getElementById(id)!.getAttribute('type');

  it('get their type back when the category is accepted', async () => {
    await CC.run(
      buildConfig(
        () => undefined,
        (key) => key,
        categories
      )
    );
    expect(typeOf('module')).toBe('text/plain');

    CC.acceptCategory('analytics');

    expect(typeOf('module')).toBe('module');
    expect(typeOf('classic')).toBeNull();
  });
});
