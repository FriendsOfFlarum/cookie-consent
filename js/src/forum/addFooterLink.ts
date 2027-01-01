import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import Footer from 'flarum/forum/components/Footer';
import preferencesButton from './preferencesButton';

/**
 * Shown even when every cookie is necessary, like the banner's own preferences
 * button: the dialog still tells visitors what is stored and why.
 */
export default function addFooterLink(): void {
  extend(Footer.prototype, 'items', (items) => {
    if (!app.forum.attribute<boolean>('fof-cookie-consent.footerLink')) return;

    items.add('cookiePreferences', preferencesButton('Button Button--text Button--link'));
  });
}
