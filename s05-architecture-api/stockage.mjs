import { readFile, writeFile, rename } from 'node:fs/promises';

const FICHIER = new URL('./rdv.json', import.meta.url);

// Infrastructure fournie : une seule instance par fichier, dans un seul processus.
// Cette file locale ne remplace pas les garanties d'une base de données.
export function creerStockage(fichier = FICHIER) {
  const temporaire = fichier instanceof URL ? new URL(fichier.href + '.tmp') : fichier + '.tmp';
  let attente = Promise.resolve();

  async function lire() {
    try {
      const rdvs = JSON.parse(await readFile(fichier, 'utf8'));
      if (!Array.isArray(rdvs)) throw new Error('Le stockage doit contenir un tableau');
      return rdvs;
    } catch (err) {
      if (err.code === 'ENOENT') return [];
      throw err;
    }
  }

  async function ecrire(rdvs) {
    await writeFile(temporaire, JSON.stringify(rdvs, null, 2), 'utf8');
    await rename(temporaire, fichier);
  }

  function dansLaFile(tache) {
    const operation = attente.then(tache);
    attente = operation.catch(() => {});
    return operation;
  }

  return {
    charger: () => attente.then(lire),
    // Contrat atomique : true si ajouté, false si l'heure est déjà prise.
    // MongoDB pourra l'implémenter avec une insertion et un index unique.
    ajouterSiLibre(rdv) {
      return dansLaFile(async () => {
        const rdvs = await lire();
        if (rdvs.some((present) => present.heure === rdv.heure)) return false;
        rdvs.push(rdv);
        await ecrire(rdvs);
        return true;
      });
    },
    annuler(client) {
      return dansLaFile(async () => {
        const rdvs = await lire();
        const restants = rdvs.filter((rdv) => rdv.client !== client);
        await ecrire(restants);
        return { annules: rdvs.length - restants.length };
      });
    },
  };
}
