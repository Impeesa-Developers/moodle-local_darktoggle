<?php
// This file is part of local_darktoggle, a plugin for Moodle - https://moodle.org/
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program.  If not, see <https://www.gnu.org/licenses/>.

/**
 * Decides where the dark mode is offered and prints it.
 *
 * @package    local_darktoggle
 * @copyright  2026 Impeesa Developers <https://github.com/Impeesa-Developers>
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_darktoggle;

use core\hook\output\before_standard_head_html_generation;
use core\hook\output\before_standard_top_of_body_html_generation;
use core\output\html_writer;
use core\url;

/**
 * Dark mode output.
 */
class manager {
    /**
     * Whether the current person gets the button on the current page.
     *
     * @return bool
     */
    public static function is_active(): bool {
        global $PAGE, $USER;

        if (during_initial_install() || !get_config('local_darktoggle', 'enabled')) {
            return false;
        }
        // Only Boost and the themes built on it.
        if ($PAGE->theme->name !== 'boost' && !in_array('boost', $PAGE->theme->parents)) {
            return false;
        }
        // Moodle 5.3 has its own colour modes. If the site uses them, step aside.
        if (get_config('theme_boost', 'enablecolourmodes')) {
            return false;
        }
        return self::is_allowed((string) get_config('local_darktoggle', 'users'), (string) ($USER->username ?? ''));
    }

    /**
     * Whether a username is in the list of the settings. An empty list means everybody.
     *
     * @param string $list Usernames separated by commas or spaces.
     * @param string $username
     * @return bool
     */
    public static function is_allowed(string $list, string $username): bool {
        $names = preg_split('/[\s,;]+/', \core_text::strtolower($list), -1, PREG_SPLIT_NO_EMPTY);
        return !$names || in_array($username, $names, true);
    }

    /**
     * Sets the mode before anything is painted, so that there is no white flash.
     *
     * @param before_standard_head_html_generation $hook
     */
    public static function head(before_standard_head_html_generation $hook): void {
        if (!self::is_active()) {
            return;
        }
        $default = get_config('local_darktoggle', 'defaultmode');
        $default = in_array($default, ['light', 'dark']) ? $default : 'system';
        $js = "(function(){var r=document.documentElement,d='$default',m=null;"
            . "try{m=localStorage.getItem('local_darktoggle');}catch(e){}"
            . "if(m!=='light'&&m!=='dark'){m=d!=='system'?d:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');}"
            . "r.setAttribute('data-darktoggle-default',d);r.setAttribute('data-bs-theme',m);})();";
        $hook->add_html(html_writer::script($js)
            . html_writer::empty_tag('link', ['rel' => 'stylesheet', 'href' => self::file('dark.css')])
            . html_writer::tag('script', '', ['defer' => 'defer', 'src' => self::file('toggle.js')]));
    }

    /**
     * The login page has no navigation bar, so the button floats in a corner.
     *
     * @param before_standard_top_of_body_html_generation $hook
     */
    public static function login(before_standard_top_of_body_html_generation $hook): void {
        global $PAGE;
        if ($PAGE->pagelayout === 'login') {
            $hook->add_html(self::button(true));
        }
    }

    /**
     * The button.
     *
     * @param bool $floating
     * @return string
     */
    public static function button(bool $floating = false): string {
        global $OUTPUT;
        return self::is_active() ? $OUTPUT->render_from_template('local_darktoggle/button', ['floating' => $floating]) : '';
    }

    /**
     * Address of a file of the plugin, which changes when the file does.
     *
     * @param string $name
     * @return string
     */
    private static function file(string $name): string {
        return (new url('/local/darktoggle/' . $name, ['v' => filemtime(dirname(__DIR__) . '/' . $name)]))->out(false);
    }
}