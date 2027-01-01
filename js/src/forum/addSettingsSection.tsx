import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import Button from 'flarum/common/components/Button';
import FieldSet from 'flarum/common/components/FieldSet';
import extractText from 'flarum/common/utils/extractText';
import type ItemList from 'flarum/common/utils/ItemList';
import type Mithril from 'mithril';
import cookiePreferences from './utils/cookiePreferences';

export default function addSettingsSection(): void {
  extend('flarum/forum/components/SettingsPage', 'settingsItems', (items: ItemList<Mithril.Children>) => {
    items.add(
      'cookies',
      <FieldSet
        className="Settings-cookies FieldSet--min"
        label={extractText(app.translator.trans('fof-cookie-consent.forum.settings.heading'))}
        description={extractText(app.translator.trans('fof-cookie-consent.forum.settings.description'))}
      >
        <Button className="Button" aria-haspopup="dialog" onclick={() => cookiePreferences.open()}>
          {app.translator.trans('fof-cookie-consent.forum.banner.preferences')}
        </Button>
      </FieldSet>,
      // Between core's privacy (80) and device (70) sections.
      75
    );
  });
}
