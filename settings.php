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
 * Settings.
 *
 * @package    local_darktoggle
 * @copyright  2026 Impeesa Developers <https://github.com/Impeesa-Developers>
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

if ($hassiteconfig) {
    $settings = new admin_settingpage('local_darktoggle', get_string('pluginname', 'local_darktoggle'));

    if ($ADMIN->fulltree) {
        $logo = \core\output\html_writer::empty_tag('img', [
            'src' => (new \core\url('/local/darktoggle/pix/impeesa.png'))->out(false),
            'alt' => 'Impeesa Developers', 'width' => 48, 'height' => 48, 'class' => 'me-3',
        ]);
        $settings->add(new admin_setting_heading('local_darktoggle/about', '',
            \core\output\html_writer::div($logo . \core\output\html_writer::div(get_string('credits', 'local_darktoggle')),
                'd-flex align-items-center')));
        $settings->add(new admin_setting_configcheckbox('local_darktoggle/enabled',
            get_string('enabled', 'local_darktoggle'), get_string('enabled_desc', 'local_darktoggle'), 1));
        $settings->add(new admin_setting_configselect('local_darktoggle/defaultmode',
            get_string('defaultmode', 'local_darktoggle'), get_string('defaultmode_desc', 'local_darktoggle'), 'system', [
                'system' => get_string('mode_system', 'local_darktoggle'),
                'light' => get_string('mode_light', 'local_darktoggle'),
                'dark' => get_string('mode_dark', 'local_darktoggle'),
            ]));
        $settings->add(new admin_setting_configtext('local_darktoggle/users',
            get_string('users', 'local_darktoggle'), get_string('users_desc', 'local_darktoggle'), '', PARAM_TEXT, 60));
    }

    $ADMIN->add('localplugins', $settings);
}