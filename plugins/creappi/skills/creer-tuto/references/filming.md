# Filming a real screen

How to write `tournage.mjs`, the script that plays the gestures and can be played again when the screen changes.

```js
export const ecran = { largeur: 1440, hauteur: 810, echelle: 2, tactile: false, langue: 'fr-FR', fuseau: 'Europe/Paris' };

export async function preparer({ page, contexte }) {
  await page.goto('http://localhost:5001');
}

export async function jouer(camera, page) {
  camera.etape('ouvrir');
  await camera.cliquer(page.getByRole('button', { name: 'Planning' }));
  await camera.attendre(page.getByText('Lundi'));
}
```

`preparer` runs off camera: test data, network routes, sign-in, first screen settled. `jouer` runs on camera, with the clock of the page stopped: time goes forward only when the camera takes an image, so a slow machine films a smooth screen.

| Gesture | Films |
| --- | --- |
| `camera.etape(id)` | nothing: the next gestures belong to this step of `lecon.json` |
| `camera.cliquer(target)` | the click, then the movement it starts |
| `camera.ecrire(target, text)` | the click in the field, then each letter |
| `camera.ecrire(target, text, { remplacer: true })` | the same, over the value already in the field |
| `camera.cliquer(target, { quitter: { x: 5, y: 400 } })` | the click, then the real mouse leaves, so that no hover or tooltip stays |
| `camera.touche('Enter')` | the key, then the movement it starts |
| `camera.defiler(target, distance)` | the scroll, in pixels |
| `camera.montrer(target)` | the pointer going to the target, without a click |
| `camera.cadrer(target)` | the camera going to a zone, such as the result of a click |
| `camera.attendre(target)` | the arrival of something, such as a window: the camera goes back to the whole screen |

A target is a Playwright locator, by its visible name.

| Case | What to do |
| --- | --- |
| Screen of a computer | 1440 by 810 at scale 2, so that a zoom stays sharp |
| Web app on a phone | `tactile: true`, 390 by 844 at scale 3 |
| Flutter web | ask for the semantics once (`flt-semantics-placeholder`, click event), then target by role and name |
| Native app | film its web build; without one, a `prise/` folder in the same form can come from the emulator |
| Test banner, version, real address | hide it with `page.addStyleTag` in `preparer` |
| Page that needs the clock in `preparer` | `page.waitForTimeout` works there, and only there |
| Date shown on screen | choose a day of the current week, so that the calendar is not empty |

The script stops with `TARGET_NOT_VISIBLE` or `TARGET_OFF_SCREEN` and saves `prise/echec.jpg`.
