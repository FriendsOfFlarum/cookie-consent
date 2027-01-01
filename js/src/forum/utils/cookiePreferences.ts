import app from 'flarum/forum/app';
import * as CookieConsent from 'vanilla-cookieconsent';
import type { SerializedCategory } from '../buildConfig';

/**
 * The visitor's cookie preferences, for other extensions to link to. Public
 * API: imported as `ext:fof/cookie-consent/forum/utils/cookiePreferences`.
 */
const cookiePreferences = {
  /**
   * Whether any category can be turned on or off. Without one, the dialog still
   * opens and lists the cookies in use, but there is nothing to change.
   */
  hasChoices(): boolean {
    const categories: Record<string, SerializedCategory> = app.forum.attribute('fof-cookie-consent.categories');

    return Object.values(categories).some((category) => !category.readOnly);
  },

  /** Open the preferences dialog, whether or not the visitor has answered the banner. */
  open(): void {
    // An open phone drawer would hold the focus behind the dialog.
    app.drawer.hide();
    CookieConsent.showPreferences();
  },
};

export default cookiePreferences;
