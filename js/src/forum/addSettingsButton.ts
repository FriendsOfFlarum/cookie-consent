import { extend } from 'flarum/common/extend';
import type ItemList from 'flarum/common/utils/ItemList';
import type Mithril from 'mithril';
import cookiePreferences from './utils/cookiePreferences';
import preferencesButton from './preferencesButton';

export default function addSettingsButton(): void {
  extend('flarum/forum/components/SettingsPage', 'privacyItems', (items: ItemList<Mithril.Children>) => {
    if (!cookiePreferences.hasChoices()) return;

    items.add('cookiePreferences', preferencesButton('Button'));
  });
}
