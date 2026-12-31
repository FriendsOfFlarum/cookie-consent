import { describe, it, expect, beforeEach } from '@jest/globals';
import { createRequire } from 'module';

const CC = createRequire(import.meta.url)('vanilla-cookieconsent') as typeof import('vanilla-cookieconsent');
import buildConfig from '../../src/forum/buildConfig';

const trans = (key: string) => key;

const isRtl = () => document.querySelector('#cc-main')!.classList.contains('cc--rtl');

describe('text direction', () => {
  beforeEach(() => {
    CC.reset(true);
  });

  it('mirrors the banner and dialog when the forum reads right to left', async () => {
    await CC.run(buildConfig(() => undefined, trans, undefined, undefined, true));

    expect(isRtl()).toBe(true);
  });

  it('leaves them alone when it reads left to right', async () => {
    await CC.run(buildConfig(() => undefined, trans));

    expect(isRtl()).toBe(false);
  });
});
