// This file is part of local_darktoggle, a plugin for Moodle - https://moodle.org/
//
// This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public
// License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later
// version. See LICENSE and NOTICE.md.

/**
 * The sun and moon button.
 *
 * @copyright  2026 Impeesa Developers <https://github.com/Impeesa-Developers>
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
(() => {
    const KEY = 'local_darktoggle';
    const root = document.documentElement;
    const device = window.matchMedia('(prefers-color-scheme: dark)');
    const isDark = () => root.getAttribute('data-bs-theme') === 'dark';
    const byDefault = () => {
        const mode = root.dataset.darktoggleDefault;
        return mode === 'light' || mode === 'dark' ? mode : (device.matches ? 'dark' : 'light');
    };
    const stored = () => {
        try {
            const mode = localStorage.getItem(KEY);
            return mode === 'light' || mode === 'dark' ? mode : null;
        } catch (e) {
            return null;
        }
    };

    const rgba = (text) => (text.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
    const luminance = (c) => c.slice(0, 3).map((x) => x / 255)
        .map((x) => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
        .reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0);

    /** The colour actually behind an element. */
    const behind = (element) => {
        for (let e = element; e; e = e.parentElement) {
            const c = rgba(getComputedStyle(e).backgroundColor);
            if (c.length < 4 || c[3] > 0.5) {
                return c;
            }
        }
        return [29, 33, 37];
    };

    /** Course authors write colours by hand. Where they become unreadable on a dark page, only the text is changed. */
    const fixContent = () => {
        document.querySelectorAll('.darktoggle-onlight, .darktoggle-lift')
            .forEach((e) => e.classList.remove('darktoggle-onlight', 'darktoggle-lift'));
        if (!isDark()) {
            return;
        }
        document.querySelectorAll('#page [style*="color"], #page [style*="background"], #page [bgcolor], #page font[color]')
            .forEach((e) => {
                if (e instanceof SVGElement || e.closest('.tox, svg')) {
                    return;
                }
                const back = luminance(behind(e));
                const text = luminance(rgba(getComputedStyle(e).color));
                if ((Math.max(back, text) + 0.05) / (Math.min(back, text) + 0.05) < 4) {
                    e.classList.add(back > 0.18 ? 'darktoggle-onlight' : 'darktoggle-lift');
                }
            });
    };

    const paint = () => {
        document.querySelectorAll('[data-action="darktoggle"]').forEach((button) => {
            const label = isDark() ? button.dataset.tolight : button.dataset.todark;
            button.querySelector('.icon').className = `icon fa ${isDark() ? 'fa-sun' : 'fa-moon'} fa-fw m-0`;
            button.setAttribute('aria-label', label);
            button.title = label;
        });
        fixContent();
    };
    const apply = () => {
        root.setAttribute('data-bs-theme', stored() || byDefault());
        paint();
    };

    document.addEventListener('click', (e) => {
        if (!e.target.closest('[data-action="darktoggle"]')) {
            return;
        }
        const mode = isDark() ? 'light' : 'dark';
        try {
            // Back to what the page would do by itself: forget the choice and follow the device again.
            if (mode === byDefault()) {
                localStorage.removeItem(KEY);
            } else {
                localStorage.setItem(KEY, mode);
            }
        } catch (error) {
            // Without storage the choice lasts until the next page.
        }
        root.setAttribute('data-bs-theme', mode);
        paint();
    });
    device.addEventListener('change', apply);
    window.addEventListener('storage', (e) => e.key === KEY && apply());
    paint();
})();
