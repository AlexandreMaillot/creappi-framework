// Montre les images calculées en 3D dans un plan. À copier dans plans/, après images/carte.js.
// `debut` et `nombre` : images du film ; `dessinerTextes(ms)` pose les textes au-dessus.
function monterPlan3d({ debut, nombre, dessinerTextes = () => {} }) {
  const { images_par_seconde: cadence, images } = window.IMAGES_3D;
  const toile = document.querySelector('canvas');
  const pinceau = toile.getContext('2d');
  const noms = images.slice(debut, debut + nombre);
  if (noms.length !== nombre) throw new Error(`IMAGE_MISSING: ${debut} to ${debut + nombre - 1}`);
  const chargees = new Map([...new Set(noms)].map((nom) => {
    const image = new Image();
    image.src = `images/${nom}`;
    return [nom, image];
  }));
  window.plan = {
    duree: (nombre / cadence) * 1000,
    dessiner(ms) {
      const rang = Math.min(nombre - 1, Math.max(0, Math.floor((ms / 1000) * cadence + 1e-4)));
      pinceau.drawImage(chargees.get(noms[rang]), 0, 0, toile.width, toile.height);
      dessinerTextes(ms);
    },
    pret: Promise.all([...chargees.values()].map((image) => image.decode())),
  };
}
