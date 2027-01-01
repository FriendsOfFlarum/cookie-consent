import cookiePreferences from './utils/cookiePreferences';

const LINKS = 'a[href$="#cookie-settings"], [data-cc="show-preferencesModal"]';

/**
 * Lets any link open the preferences, wherever and whenever it is rendered. The
 * library only binds the `data-cc` elements on the page when it starts.
 */
export default function openFromLinks(): void {
  document.addEventListener(
    'click',
    (event) => {
      const link = (event.target as Element).closest<HTMLElement>(LINKS);

      if (!link || (link instanceof HTMLAnchorElement && link.host !== window.location.host)) return;

      event.preventDefault();
      cookiePreferences.open();
    },
    // Ahead of the link's own handlers: Mithril's would navigate to the hash.
    { capture: true }
  );
}
