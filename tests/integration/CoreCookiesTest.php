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

use Flarum\Foundation\Config;
use Flarum\Http\CookieFactory;
use Flarum\Testing\integration\TestCase;
use FoF\CookieConsent\Category;
use FoF\CookieConsent\CategoryRegistry;
use Illuminate\Support\Arr;
use PHPUnit\Framework\Attributes\Test;
use Symfony\Component\Yaml\Yaml;

/**
 * The banner should account for the cookies Flarum itself sets, so the
 * preferences modal can tell visitors what is stored and why — rather than
 * listing only whatever third-party extensions happen to declare.
 */
class CoreCookiesTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->extension('fof-cookie-consent');
    }

    private function necessary(): array
    {
        return $this->app()->getContainer()->make(CategoryRegistry::class)->all()['necessary']->cookies;
    }

    #[Test]
    public function the_session_and_remember_cookies_are_declared(): void
    {
        $cookies = $this->necessary();

        $this->assertContains('flarum_session', $cookies);
        $this->assertContains('flarum_remember', $cookies);
    }

    #[Test]
    public function the_locale_cookie_is_declared(): void
    {
        // Core reads an unprefixed `locale` cookie to pick the display
        // language. It is necessary — losing it resets the visitor's language.
        $this->assertContains('locale', $this->necessary());
    }

    #[Test]
    public function the_consent_cookie_itself_is_declared(): void
    {
        $this->assertContains('cc_cookie', $this->necessary());
    }

    #[Test]
    public function core_cookies_honour_a_custom_cookie_prefix(): void
    {
        // `cookie.name` in config.php renames every core cookie, so the names
        // come from core's CookieFactory rather than being hardcoded.
        $config = new Config([
            'url'    => 'http://localhost',
            'cookie' => ['name' => 'discuss'],
        ]);

        $registry = new CategoryRegistry([], new CookieFactory($config));

        $this->assertContains('discuss_session', $registry->all()['necessary']->cookies);
        $this->assertContains('discuss_remember', $registry->all()['necessary']->cookies);
    }

    #[Test]
    public function every_declared_core_cookie_has_a_description(): void
    {
        $this->assertEveryCookieDescribed(
            $this->app()->getContainer()->make(CategoryRegistry::class)->all()['necessary']
        );
    }

    #[Test]
    public function core_cookies_keep_their_description_under_a_custom_cookie_prefix(): void
    {
        $config = new Config([
            'url'    => 'http://localhost',
            'cookie' => ['name' => 'discuss'],
        ]);

        $necessary = (new CategoryRegistry([], new CookieFactory($config)))->all()['necessary'];

        $this->assertEveryCookieDescribed($necessary);
        $this->assertSame('fof-cookie-consent.forum.cookies.flarum_session', $necessary->descriptions['discuss_session']);
        $this->assertSame('fof-cookie-consent.forum.cookies.flarum_remember', $necessary->descriptions['discuss_remember']);
    }

    private function assertEveryCookieDescribed(Category $category): void
    {
        $translations = Yaml::parseFile(__DIR__.'/../../resources/locale/en.yml');

        foreach ($category->cookies as $cookie) {
            $key = $category->descriptions[$cookie] ?? null;

            $this->assertNotNull($key, "no description key for the `$cookie` cookie");
            $this->assertIsString(Arr::get($translations, $key), "`$key`, describing the `$cookie` cookie, is not in en.yml");
        }
    }

    #[Test]
    public function necessary_cookies_are_never_erased(): void
    {
        $compiled = $this->app()->getContainer()->make(CategoryRegistry::class)->toArray();

        // They are declared for transparency in the preferences modal, but the
        // category is read-only so the library never clears them.
        $this->assertTrue($compiled['necessary']['readOnly']);
        $this->assertArrayNotHasKey('autoClear', $compiled['necessary']);
    }
}
