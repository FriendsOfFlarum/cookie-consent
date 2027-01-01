import app from 'flarum/forum/app';
import cookiePreferences from './utils/cookiePreferences';

const HASH = '#cookie-settings';

/** Another page can have a section of its own by this name. */
function pointsHere(link: HTMLAnchorElement): boolean {
  const page = (url: string) => url.split('#')[0].replace(/\/$/, '');

  return link.hash === HASH && [window.location.href, app.forum.attribute<string>('baseUrl')].map(page).includes(page(link.href));
}

/**
 * Lets any link open the preferences, wherever and whenever it is rendered. The
 * library only binds the `data-cc` elements on the page when it starts.
 */
export default function openFromLinks(): void {
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target as Element;
      const link = target.closest<HTMLAnchorElement>(`a[href$="${HASH}"]`);

      if (!target.closest('[data-cc="show-preferencesModal"]') && !(link && pointsHere(link))) return;

      event.preventDefault();
      cookiePreferences.open();
    },
    // Ahead of the link's own handlers: Mithril's would navigate to the hash.
    { capture: true }
  );
}
