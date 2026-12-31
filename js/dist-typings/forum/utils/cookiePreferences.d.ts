/**
 * The visitor's cookie preferences, for other extensions to link to. Public
 * API: imported as `ext:fof/cookie-consent/forum/utils/cookiePreferences`.
 */
declare const cookiePreferences: {
    /**
     * Whether any category can be turned on or off. Without one, the dialog still
     * opens and lists the cookies in use, but there is nothing to change.
     */
    hasChoices(): boolean;
    /** Open the preferences dialog, whether or not the visitor has answered the banner. */
    open(): void;
};
export default cookiePreferences;
