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
 * Plugin callbacks.
 *
 * @package    local_darktoggle
 * @copyright  2026 Impeesa Developers <https://github.com/Impeesa-Developers>
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Adds the button to the navigation bar.
 *
 * @param \core\output\renderer_base $output
 * @return string
 */
function local_darktoggle_render_navbar_output(\core\output\renderer_base $output): string {
    return \local_darktoggle\manager::button();
}