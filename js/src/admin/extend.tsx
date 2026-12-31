import app from 'flarum/admin/app';
import Extend from 'flarum/common/extenders';

const LAYOUTS = ['box', 'box wide', 'box inline', 'cloud', 'cloud inline', 'bar', 'bar inline'];

const POSITIONS = [
  'top left',
  'top center',
  'top right',
  'middle left',
  'middle center',
  'middle right',
  'bottom left',
  'bottom center',
  'bottom right',
];

/** Build a `{value: label}` map, labelling each option from the locale file. */
function options(values: string[], prefix: string): Record<string, string> {
  return values.reduce((map: Record<string, string>, value) => {
    map[value] = app.translator.trans(`fof-cookie-consent.admin.settings.${prefix}.${value.replace(/ /g, '_')}`) as string;

    return map;
  }, {});
}

export default [
  new Extend.Admin()
    .section(
      () => ({
        id: 'banner',
        icon: 'fas fa-cookie-bite',
        label: app.translator.trans('fof-cookie-consent.admin.sections.banner.label'),
        description: app.translator.trans('fof-cookie-consent.admin.sections.banner.description'),
      }),
      50
    )
    .section(
      () => ({
        id: 'preferences',
        icon: 'fas fa-sliders-h',
        label: app.translator.trans('fof-cookie-consent.admin.sections.preferences.label'),
        description: app.translator.trans('fof-cookie-consent.admin.sections.preferences.description'),
      }),
      40
    )
    .section(
      () => ({
        id: 'undeclared',
        icon: 'fas fa-eraser',
        label: app.translator.trans('fof-cookie-consent.admin.sections.undeclared.label'),
        description: app.translator.trans('fof-cookie-consent.admin.sections.undeclared.description'),
      }),
      30
    )
    .section(
      () => ({
        id: 'colors',
        icon: 'fas fa-palette',
        label: app.translator.trans('fof-cookie-consent.admin.sections.colors.label'),
        description: app.translator.trans('fof-cookie-consent.admin.sections.colors.description'),
      }),
      20
    )
    .setting(
      () => ({
        setting: 'fof-cookie-consent.learnMoreLinkUrl',
        section: 'banner',
        label: app.translator.trans('fof-cookie-consent.admin.settings.learnMoreLinkUrl'),
        help: app.translator.trans('fof-cookie-consent.admin.settings.learnMoreLinkUrl_help'),
        type: 'text',
      }),
      40
    )
    .setting(
      () => ({
        setting: 'fof-cookie-consent.layout',
        section: 'banner',
        label: app.translator.trans('fof-cookie-consent.admin.settings.layout'),
        help: app.translator.trans('fof-cookie-consent.admin.settings.layout_help'),
        type: 'select',
        options: options(LAYOUTS, 'layouts'),
        default: 'box',
      }),
      30
    )
    .setting(
      () => ({
        setting: 'fof-cookie-consent.position',
        section: 'banner',
        label: app.translator.trans('fof-cookie-consent.admin.settings.position'),
        type: 'select',
        options: options(POSITIONS, 'positions'),
        default: 'bottom right',
      }),
      20
    )
    .setting(
      () => ({
        setting: 'fof-cookie-consent.equalWeightButtons',
        section: 'banner',
        label: app.translator.trans('fof-cookie-consent.admin.settings.equalWeightButtons'),
        help: app.translator.trans('fof-cookie-consent.admin.settings.equalWeightButtons_help'),
        type: 'boolean',
      }),
      10
    )
    .setting(
      () => ({
        setting: 'fof-cookie-consent.footerLink',
        section: 'preferences',
        label: app.translator.trans('fof-cookie-consent.admin.settings.footerLink'),
        help: app.translator.trans('fof-cookie-consent.admin.settings.footerLink_help'),
        type: 'boolean',
      }),
      0
    )
    .setting(
      () => ({
        setting: 'fof-cookie-consent.sweepUndeclared',
        section: 'undeclared',
        label: app.translator.trans('fof-cookie-consent.admin.settings.sweepUndeclared'),
        help: app.translator.trans('fof-cookie-consent.admin.settings.sweepUndeclared_help'),
        type: 'boolean',
      }),
      20
    )
    .setting(
      () => ({
        setting: 'fof-cookie-consent.allowedCookies',
        section: 'undeclared',
        label: app.translator.trans('fof-cookie-consent.admin.settings.allowedCookies'),
        help: app.translator.trans('fof-cookie-consent.admin.settings.allowedCookies_help'),
        type: 'textarea',
      }),
      10
    )
    .setting(
      () => ({
        setting: 'fof-cookie-consent.backgroundColor',
        section: 'colors',
        label: app.translator.trans('fof-cookie-consent.admin.settings.backgroundColor'),
        type: 'color-preview',
      }),
      40
    )
    .setting(
      () => ({
        setting: 'fof-cookie-consent.textColor',
        section: 'colors',
        label: app.translator.trans('fof-cookie-consent.admin.settings.textColor'),
        type: 'color-preview',
      }),
      30
    )
    .setting(
      () => ({
        setting: 'fof-cookie-consent.buttonBackgroundColor',
        section: 'colors',
        label: app.translator.trans('fof-cookie-consent.admin.settings.button_background'),
        type: 'color-preview',
      }),
      20
    )
    .setting(
      () => ({
        setting: 'fof-cookie-consent.buttonTextColor',
        section: 'colors',
        label: app.translator.trans('fof-cookie-consent.admin.settings.button_text'),
        type: 'color-preview',
      }),
      10
    ),
];
