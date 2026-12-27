const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const scripts = path.join(__dirname, "../../plugins/creappi/skills/creer-visuel/scripts");
const load = (name) => import(pathToFileURL(path.join(scripts, name)).href);

const line = { gauche: 100, droite: 500, haut: 100, bas: 200 };
const text = (texte, corps, lignes) => ({ texte, feuilles: [{ corps, lignes }] });
const section = (textes, oublies = []) => ({ largeur: 1080, hauteur: 1350, textes, oublies });

async function judge(releve, contrastes) {
  const { jugerSection } = await load("mesurer.mjs");
  const { lireFormat } = await load("formats.mjs");
  return jugerSection(releve, contrastes, lireFormat("portrait"));
}

test("a readable text inside the margins has no defect", async () => {
  assert.deepEqual(await judge(section([text("Bonjour", 90, [line])]), [[7]]), []);
});

test("a text too small once on a phone is named", async () => {
  const [defect] = await judge(section([text("petit", 20, [line])]), [[7]]);
  assert.match(defect, /petit.*7\.2 px/);
});

test("a large text passes at the contrast a small one fails", async () => {
  assert.deepEqual(await judge(section([text("grand", 90, [line])]), [[3.5]]), []);
  assert.match((await judge(section([text("moyen", 40, [line])]), [[3.5]]))[0], /contraste 3\.5/);
});

test("a text past the margins is named", async () => {
  assert.match((await judge(section([text("long", 90, [{ ...line, droite: 1050 }])]), [[7]]))[0], /sort des marges/);
});

test("two texts on top of each other are named", async () => {
  const textes = [text("un", 90, [line]), text("deux", 90, [{ ...line, haut: 150, bas: 250 }])];
  assert.match((await judge(section(textes), [[7], [7]]))[0], /recouvre/);
});

test("a word left without a mark is named", async () => {
  assert.match((await judge(section([], ["oublié"]), []))[0], /data-texte/);
});

test("a section of the wrong size is named", async () => {
  assert.match((await judge({ ...section([]), hauteur: 1400 }, []))[0], /1080 x 1400/);
});
