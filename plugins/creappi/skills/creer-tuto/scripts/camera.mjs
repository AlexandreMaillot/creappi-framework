import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PAS_MS = 1000 / 30;
const IMAGES_STABLES = 8;
const MOUVEMENT_MAX_S = 1.2;
const ATTENTE_MAX_MS = 20_000;
const REPOS_REEL_MS = 15;
const QUALITE = 92;

const arrondir = (valeur) => Math.round(valeur * 10) / 10;

export class Camera {
  #page;
  #dossier;
  #etape = null;
  #fichiers = new Map();
  #derniere = null;

  constructor(page, dossier) {
    this.#page = page;
    this.#dossier = dossier;
    this.gestes = [];
  }

  etape(id) {
    this.#etape = id;
  }

  async cliquer(repere, { mouvementMax, quitter } = {}) {
    const { cible, point } = await this.#viser(repere);
    await this.#jouer({ type: 'cliquer', cible, point }, async () => {
      await this.#page.mouse.click(point.x, point.y);
      if (quitter) await this.#page.mouse.move(quitter.x, quitter.y);
      return this.#filmerMouvement(mouvementMax);
    });
  }

  async ecrire(repere, texte, { remplacer = false } = {}) {
    const { cible, point } = await this.#viser(repere);
    await this.#jouer({ type: 'ecrire', cible, point, texte }, async () => {
      await this.#page.mouse.click(point.x, point.y);
      if (remplacer) await this.#page.keyboard.press('ControlOrMeta+A');
      await this.#avancer(300);
      const images = [await this.#photographier()];
      for (const lettre of texte) {
        await this.#page.keyboard.type(lettre);
        await this.#avancer(PAS_MS * 2);
        images.push(await this.#photographier());
      }
      return images;
    });
  }

  async touche(nom) {
    await this.#jouer({ type: 'touche', touche: nom }, async () => {
      await this.#page.keyboard.press(nom);
      return this.#filmerMouvement();
    });
  }

  async defiler(repere, distance) {
    const { cible, point } = await this.#viser(repere);
    await this.#jouer({ type: 'defiler', cible, point }, async () => {
      await this.#page.mouse.move(point.x, point.y);
      const images = [];
      for (let rang = 0; rang < 15; rang += 1) {
        await this.#page.mouse.wheel(0, distance / 15);
        await this.#avancer(PAS_MS);
        images.push(await this.#photographier());
      }
      return [...images, ...(await this.#filmerMouvement())];
    });
  }

  async montrer(repere) {
    const { cible, point } = await this.#viser(repere);
    await this.#jouer({ type: 'montrer', cible, point }, async () => [await this.#photographier()]);
  }

  async cadrer(repere) {
    const { cible } = await this.#viser(repere);
    await this.#jouer({ type: 'cadrer', cible }, async () => [await this.#photographier()]);
  }

  async attendre(repere) {
    const limite = Date.now() + ATTENTE_MAX_MS;
    while (!(await repere.first().isVisible())) {
      if (Date.now() > limite) throw new Error(`TARGET_NOT_VISIBLE: ${repere}`);
      await this.#avancer(PAS_MS);
    }
    await this.#jouer({ type: 'attendre' }, () => this.#filmerMouvement());
  }

  async #viser(repere) {
    const premier = repere.first();
    const limite = Date.now() + ATTENTE_MAX_MS;
    let boite = null;
    while (!(boite = await premier.boundingBox().catch(() => null))) {
      if (Date.now() > limite) throw new Error(`TARGET_NOT_VISIBLE: ${repere}`);
      await this.#avancer(PAS_MS);
    }
    const { width, height } = this.#page.viewportSize();
    const point = { x: arrondir(boite.x + boite.width / 2), y: arrondir(boite.y + boite.height / 2) };
    if (point.x < 0 || point.y < 0 || point.x > width || point.y > height) {
      throw new Error(`TARGET_OFF_SCREEN: ${repere}, scroll to it on camera first`);
    }
    const cible = { x: arrondir(boite.x), y: arrondir(boite.y), l: arrondir(boite.width), h: arrondir(boite.height) };
    return { cible, point };
  }

  async #jouer(geste, filmer) {
    if (!this.#etape) throw new Error('STEP_MISSING: call camera.etape(id) before the first gesture');
    const avant = this.#derniere ?? (await this.#photographier());
    const rang = String(this.gestes.length + 1).padStart(2, '0');
    const images = await filmer();
    this.gestes.push({ id: `${this.#etape}-${rang}`, etape: this.#etape, ...geste, avant, images });
  }

  async #filmerMouvement(maximum = MOUVEMENT_MAX_S) {
    const images = [];
    let stables = 0;
    while (images.length < (maximum * 1000) / PAS_MS && stables < IMAGES_STABLES) {
      await this.#avancer(PAS_MS);
      const image = await this.#photographier();
      stables = image === images.at(-1) ? stables + 1 : 0;
      images.push(image);
    }
    return images.slice(0, images.length - stables || 1);
  }

  async #avancer(ms) {
    await this.#page.clock.runFor(Math.round(ms));
    await new Promise((suite) => setTimeout(suite, REPOS_REEL_MS));
  }

  async #photographier() {
    const octets = await this.#page.screenshot({ type: 'jpeg', quality: QUALITE });
    const empreinte = createHash('sha256').update(octets).digest('hex');
    if (!this.#fichiers.has(empreinte)) {
      const nom = `${String(this.#fichiers.size + 1).padStart(5, '0')}.jpg`;
      writeFileSync(join(this.#dossier, nom), octets);
      this.#fichiers.set(empreinte, nom);
    }
    this.#derniere = this.#fichiers.get(empreinte);
    return this.#derniere;
  }
}
