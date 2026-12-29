const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const vm = require("node:vm");

const scripts = path.join(__dirname, "../../plugins/creappi/skills/creer-video/scripts");
const sansPython = spawnSync("python3", ["--version"]).status !== 0 && "python3 is missing";

function python(code) {
  const prelude = `import sys, json; sys.dont_write_bytecode = True; sys.path.insert(0, ${JSON.stringify(scripts)})
from types import SimpleNamespace as Film
import calculer_images as c
`;
  const { status, stdout, stderr } = spawnSync("python3", ["-c", prelude + code], { encoding: "utf8" });
  return status === 0 ? JSON.parse(stdout) : stderr;
}

test("the sheet of a half-second clip never asks for an image after the last one", async () => {
  const { choisirInstants } = await import(pathToFileURL(path.join(scripts, "formats.mjs")).href);
  assert.ok(Math.max(...choisirInstants(0.5)) <= 0.5 - 1 / 30);
  assert.deepEqual(choisirInstants(4), [0.2, 2, 3.8]);
});

test("a list of images reads numbers and ranges, and refuses an image outside the film", { skip: sansPython }, () => {
  assert.deepEqual(python('print(json.dumps(c.lire_liste("0,3-5", 6)))'), [0, 3, 4, 5]);
  assert.match(python('c.lire_liste("6", 6)'), /IMAGE_UNKNOWN/);
});

test("identical images are computed once, and a reference before the images pasted on it", { skip: sansPython }, () => {
  const code = `film = Film(NOMBRE_IMAGES=4, signature=lambda i: [1, 1, 2, 3][i], zone=lambda i: (3, (0, 0, 9, 9)) if i == 2 else None)
modeles = c.trouver_modeles(film)
print(json.dumps([modeles, [i for i, _ in c.ordonner(film, [1, 2], modeles)]]))`;
  assert.deepEqual(python(code), [[0, 0, 2, 3], [0, 3, 2]]);
});

test("a reference that is itself pasted is refused", { skip: sansPython }, () => {
  const code = `film = Film(NOMBRE_IMAGES=3, zone=lambda i: (i - 1, (0, 0, 9, 9)) if i else None)
c.ordonner(film, [2], c.trouver_modeles(film))`;
  assert.match(python(code), /ZONE_REFERENCE/);
});

test("a missing image shows the last computed one before it", { skip: sansPython }, () => {
  assert.deepEqual(python("print(json.dumps(c.dresser_carte([0, 1, 2, 3], {1, 3})))"), [1, 1, 1, 3]);
});

test("a shot shows its own images of the film at the film's pace", async () => {
  const montrees = [];
  class Image { decode() { return Promise.resolve(); } }
  const contexte = vm.createContext({
    Image,
    window: { IMAGES_3D: { images_par_seconde: 12, images: ["a", "b", "c", "c"] } },
    document: { querySelector: () => ({ width: 9, height: 16, getContext: () => ({ drawImage: (image) => montrees.push(image.src) }) }) },
  });
  vm.runInContext(readFileSync(path.join(scripts, "plan_3d.js"), "utf8"), contexte);
  vm.runInContext("monterPlan3d({ debut: 1, nombre: 3 })", contexte);
  const { plan } = contexte.window;
  await plan.pret;
  for (const ms of [0, 1000 / 12, 5000]) plan.dessiner(ms);
  assert.equal(plan.duree, 250);
  assert.deepEqual(montrees, ["images/b", "images/c", "images/c"]);
  assert.throws(() => vm.runInContext("monterPlan3d({ debut: 2, nombre: 3 })", contexte), /IMAGE_MISSING/);
});
