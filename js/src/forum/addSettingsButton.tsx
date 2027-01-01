import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import Button from 'flarum/common/components/Button';
import type ItemList from 'flarum/common/utils/ItemList';
import type Mithril from 'mithril';
import cookiePreferences from './utils/cookiePreferences';

export default function addSettingsButton(): void {
  extend('flarum/forum/components/SettingsPage', 'privacyItems', (items: ItemList<Mithril.Children>) => {
    if (!cookiePreferences.hasChoices()) return;

    items.add(
      'cookiePreferences',
      <Button className="Button" aria-haspopup="dialog" onclick={() => cookiePreferences.open()}>
        {app.translator.trans('fof-cookie-consent.forum.preferences.title')}
      </Button>
    );
  });
}
