import app from 'flarum/forum/app';
import Button from 'flarum/common/components/Button';
import type Mithril from 'mithril';
import cookiePreferences from './utils/cookiePreferences';

export default function preferencesButton(className: string): Mithril.Children {
  return (
    <Button className={className} aria-haspopup="dialog" onclick={() => cookiePreferences.open()}>
      {app.translator.trans('fof-cookie-consent.forum.preferences.title')}
    </Button>
  );
}
