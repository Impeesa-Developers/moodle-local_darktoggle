# Dark mode toggle for Moodle (local_darktoggle)

A sun and moon button for the Boost theme of Moodle 5.2.

*[En castellano, más abajo](#modo-claro-y-oscuro-para-moodle).*

- Follows the browser or the operating system until the person presses the button.
- One click changes the mode, without reloading and without a white flash on the next page.
- Changes nothing in the light mode, nor in logos, photographs or pictures.
- Text that authors coloured by hand is corrected only where it would become unreadable.
- No database, no scheduled tasks, no personal data: the choice stays in the browser.
- Follows the brand colour of the site.

## Install

1. Copy this folder to `public/local/darktoggle`. The folder must be called `darktoggle`.
2. Go to *Site administration > Notifications*, or run `php admin/cli/upgrade.php`.
3. Settings: *Site administration > Plugins > Local plugins > Dark mode toggle*. You can offer it to a few people first.

## Good to know

- Tested on Moodle 5.2 with Boost. Child themes of Boost get the button too, but their own colours are not converted.
- Moodle 5.3 has its own experimental colour modes. If they are on, this plugin steps aside.
- The writing area of the text editor stays light.

## Change the colours

Edit `tools/base.css`, or the constants at the top of `tools/build-css.mjs`, and build again with the compiled
stylesheet of a stock Boost (the `theme/styles.php` address that any page of the site loads):

    node tools/build-css.mjs boost.css

## License

GNU GPL v3 or later, keeping the credits: see `LICENSE` and `NOTICE.md`. The logo is not under the GPL: all rights reserved.

---

# Modo claro y oscuro para Moodle

Un botón con el sol y la luna para el tema Boost de Moodle 5.2.

- Sigue al navegador o al sistema mientras no se pulse el botón.
- Un toque cambia el modo, sin recargar y sin destello blanco en la página siguiente.
- No cambia nada del modo claro, ni los logotipos, ni las fotos, ni los dibujos.
- El texto con colores puestos a mano solo se corrige donde no se leería.
- Sin base de datos, sin tareas y sin datos personales: la elección se queda en el navegador.
- Respeta el color de marca del sitio.

**Instalar:** copia esta carpeta en `public/local/darktoggle` (tiene que llamarse `darktoggle`) y entra en
*Administración del sitio > Notificaciones*. Los ajustes están en *Extensiones > Extensiones locales > Modo claro y
oscuro*; ahí se puede ofrecer primero solo a unas cuantas personas.

**Conviene saber:** está probado en Moodle 5.2 con Boost. La zona de escribir del editor se queda clara. Moodle 5.3 trae
su propio modo oscuro, experimental: si está activado, este complemento se aparta.

**Licencia:** GNU GPL v3 o posterior, conservando los créditos (`LICENSE` y `NOTICE.md`). El logotipo no entra en esa licencia: todos los derechos
reservados.