<?php

/*
 * This file is part of fof/cookie-consent.
 *
 * Copyright (c) FriendsOfFlarum.
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

namespace FoF\CookieConsent\Tests\integration;

use Flarum\Testing\integration\TestCase;
use Less_Parser;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;

/**
 * An admin's colours stay the same in every theme, so whatever sits on them
 * must not come from the forum's theme, which changes.
 */
class ColorOverridesTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->extension('fof-cookie-consent');
    }

    /**
     * The last value of each custom property. Covers this extension's Less only,
     * not the library's stylesheet.
     *
     * @param array<string, string> $settings
     *
     * @return array<string, string>
     */
    private function properties(array $settings = []): array
    {
        $declarations = '';

        foreach ($this->app()->getContainer()->make('flarum.less.config') as $name => $config) {
            if (!str_starts_with($name, 'fof-cookie-consent-')) {
                continue;
            }

            $value = $settings[substr($config['key'], strlen('fof-cookie-consent.'))] ?? null;
            $declarations .= "@$name: {$config['callback']($value)};";
        }

        $parser = new Less_Parser(['compress' => false]);
        $parser->parse($declarations);
        $parser->parseFile(__DIR__.'/../../resources/less/forum.less');

        preg_match_all('/(--cc-[\w-]+):\s*([^;]+);/', $parser->getCss(), $matches);

        return array_combine($matches[1], $matches[2]);
    }

    #[Test]
    public function without_overrides_the_banner_follows_the_theme(): void
    {
        $properties = $this->properties();

        $this->assertSame('var(--body-bg)', $properties['--cc-bg']);
        $this->assertSame('var(--text-color)', $properties['--cc-primary-color']);
        $this->assertSame('var(--muted-color)', $properties['--cc-secondary-color']);
        $this->assertSame('var(--link-color)', $properties['--cc-link-color']);
        $this->assertSame('var(--control-bg)', $properties['--cc-cookie-category-block-bg']);
        $this->assertSame('var(--button-primary-color)', $properties['--cc-btn-primary-color']);
    }

    #[Test]
    public function the_message_uses_the_admins_text_colour(): void
    {
        $properties = $this->properties(['backgroundColor' => '#161317', 'textColor' => '#EFEFEF']);

        $this->assertSame('#EFEFEF', $properties['--cc-primary-color']);
        $this->assertSame('#EFEFEF', $properties['--cc-secondary-color']);
        $this->assertSame('#EFEFEF', $properties['--cc-link-color']);
    }

    #[Test]
    public function declared_colours_on_a_custom_background_ignore_the_theme(): void
    {
        $properties = $this->properties(['backgroundColor' => '#161317', 'textColor' => '#EFEFEF']);

        foreach ($properties as $name => $value) {
            // Buttons have a background of their own, which their text matches.
            if (!str_starts_with($name, '--cc-btn-')) {
                $this->assertStringNotContainsString('var(', $value, "$name follows the theme");
            }
        }
    }

    #[Test]
    public function a_low_contrast_text_colour_is_kept_as_chosen(): void
    {
        $properties = $this->properties(['backgroundColor' => '#161317', 'textColor' => '#333333']);

        $this->assertSame('#333333', $properties['--cc-primary-color']);
        $this->assertSame('#333333', $properties['--cc-secondary-color']);
    }

    #[Test]
    public function a_text_colour_alone_leaves_the_rest_to_the_theme(): void
    {
        $properties = $this->properties(['textColor' => '#444444']);

        $this->assertSame('#444444', $properties['--cc-secondary-color']);
        $this->assertSame('var(--body-bg)', $properties['--cc-bg']);
        $this->assertSame('var(--control-bg)', $properties['--cc-cookie-category-block-bg']);
    }

    /** @return array<string, array{string, string}> */
    public static function readableText(): array
    {
        return [
            'black'                        => ['#000000', '#fff'],
            'dark'                         => ['#161317', '#fff'],
            'white'                        => ['#fff', '#000'],
            'yellow'                       => ['#ffe300', '#000'],
            'darkest grey for black text'  => ['#777777', '#000'],
            'lightest grey for white text' => ['#757575', '#fff'],
            'rgb'                          => ['rgb(22, 19, 23)', '#fff'],
            'mostly opaque'                => ['rgba(255, 255, 255, 0.9)', '#000'],
            'hex with alpha'               => ['#161317e6', '#fff'],
            'rgba without alpha'           => ['rgba(22, 19, 23)', '#fff'],
            'channel out of range'         => ['rgb(510, 0, 0)', '#000'],
        ];
    }

    #[Test]
    #[DataProvider('readableText')]
    public function a_background_alone_gets_readable_text(string $background, string $expected): void
    {
        $properties = $this->properties(['backgroundColor' => $background]);

        $this->assertSame($expected, $properties['--cc-primary-color']);
        $this->assertSame($expected, $properties['--cc-secondary-color']);
        $this->assertSame($expected, $properties['--cc-link-color']);
    }

    #[Test]
    #[DataProvider('readableText')]
    public function a_button_background_alone_gets_readable_text(string $background, string $expected): void
    {
        $properties = $this->properties(['buttonBackgroundColor' => $background]);

        $this->assertSame($expected, $properties['--cc-btn-primary-color']);
        $this->assertSame($expected, $properties['--cc-btn-primary-hover-color']);
    }

    #[Test]
    public function the_admins_button_text_colour_is_kept(): void
    {
        $properties = $this->properties(['buttonBackgroundColor' => '#EFEFEF', 'buttonTextColor' => '#161317']);

        $this->assertSame('#161317', $properties['--cc-btn-primary-color']);
        $this->assertSame('#161317', $properties['--cc-btn-primary-hover-color']);
    }

    /** @return array<string, array{string}> */
    public static function backgroundsThatDependOnThePage(): array
    {
        return [
            'mostly transparent' => ['rgba(0, 0, 0, 0.1)'],
            'half black'         => ['rgba(0, 0, 0, 0.5)'],
            'half grey'          => ['rgba(102, 102, 102, 0.5)'],
        ];
    }

    #[Test]
    #[DataProvider('backgroundsThatDependOnThePage')]
    public function a_background_the_page_shows_through_keeps_the_themes_text(string $background): void
    {
        $properties = $this->properties(['backgroundColor' => $background, 'buttonBackgroundColor' => $background]);

        $this->assertSame('var(--text-color)', $properties['--cc-primary-color']);
        $this->assertSame('var(--muted-color)', $properties['--cc-secondary-color']);
        $this->assertSame('var(--button-primary-color)', $properties['--cc-btn-primary-color']);
    }

    #[Test]
    public function hovering_a_row_does_not_change_what_its_text_sits_on(): void
    {
        $properties = $this->properties(['backgroundColor' => '#757575']);

        $this->assertSame('transparent', $properties['--cc-cookie-category-block-bg']);
        $this->assertSame('transparent', $properties['--cc-cookie-category-block-hover-bg']);
    }

    #[Test]
    public function hovering_a_button_moves_it_away_from_its_text(): void
    {
        // Black text: lighter. White text, or a button too light to show it: darker.
        $this->assertSame('#848484', $this->properties(['buttonBackgroundColor' => '#777777'])['--cc-btn-primary-hover-bg']);
        $this->assertSame('#6f6f6f', $this->properties(['buttonBackgroundColor' => '#757575'])['--cc-btn-primary-hover-bg']);
        $this->assertSame('#f2f2f2', $this->properties(['buttonBackgroundColor' => '#ffffff'])['--cc-btn-primary-hover-bg']);
    }

    #[Test]
    public function switches_do_not_blend_into_a_custom_background(): void
    {
        // The library's own colour for a switch that is off.
        $properties = $this->properties(['backgroundColor' => '#667481']);

        $this->assertSame('#fff', $properties['--cc-toggle-on-bg']);
        $this->assertSame('#000', $properties['--cc-toggle-on-knob-bg']);
        $this->assertSame('rgba(255, 255, 255, 0.6)', $properties['--cc-toggle-off-bg']);
        $this->assertArrayNotHasKey('--cc-toggle-on-bg', $this->properties());
    }
}
