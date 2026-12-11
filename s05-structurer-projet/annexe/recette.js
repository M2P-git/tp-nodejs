// recette.js : 8 requêtes et les codes HTTP attendus (fichier fourni,
// à ne pas modifier). Lancer le serveur, puis dans un 2e terminal :
//   npm.cmd run recette
try {
  process.loadEnvFile(); // lit .env s'il existe (étape 3)
} catch {
  // pas de fichier .env : le port par défaut, 3000
}
const port = process.env.PORT ?? 3000;
const base = `http://localhost:${port}`;
const essai = {
  client: 'Recette', date: '2026-12-31', heure: '17:00', prestation: 'coupe',
};
const vert = (texte) => `\x1b[32m${texte}\x1b[0m`;
const rouge = (texte) => `\x1b[31m${texte}\x1b[0m`;

async function appeler(methode, chemin, corps) {
  const reponse = await fetch(base + chemin, {
    method: methode,
    headers: { 'content-type': 'application/json' },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  const texte = await reponse.text();
  let json = null;
  try {
    json = JSON.parse(texte);
  } catch {
    // la réponse n'est pas du JSON : on garde json = null
  }
  return { statut: reponse.status, json };
}

let reussis = 0;
let total = 0;
function verifier(methode, chemin, recu, attendu) {
  total += 1;
  const ok = recu === attendu;
  if (ok) reussis += 1;
  const ligne = `${methode.padEnd(6)} ${chemin.padEnd(24)} ${recu}`;
  console.log(ok ? `  ${vert('OK')}  ${ligne}`
    : `  ${rouge('KO')}  ${ligne} (attendu : ${attendu})`);
}

try {
  // ménage : un essai laissé par une recette interrompue
  const depart = await appeler('GET', '/api/rdv');
  for (const rdv of Array.isArray(depart.json) ? depart.json : []) {
    if (rdv.client === essai.client) {
      await appeler('DELETE', `/api/rdv/${rdv.id}`);
    }
  }
} catch {
  console.log(rouge(`Le serveur ne répond pas sur ${base}.`));
  console.log('Lancez-le dans un autre terminal : npm.cmd run dev');
  process.exit(1);
}

console.log(`Recette de l'API sur ${base}`);
let r = await appeler('GET', '/api/rdv');
verifier('GET', '/api/rdv', r.statut, 200);

r = await appeler('POST', '/api/rdv', essai);
verifier('POST', '/api/rdv', r.statut, 201);
const id = r.json?.id ?? 'sans-id';

r = await appeler('GET', `/api/rdv/${id}`);
verifier('GET', '/api/rdv/:id', r.statut, 200);

r = await appeler('POST', '/api/rdv', essai);
verifier('POST', '/api/rdv (doublon)', r.statut, 409);

r = await appeler('POST', '/api/rdv', { client: 'Recette' });
verifier('POST', '/api/rdv (incomplet)', r.statut, 400);

r = await appeler('PUT', `/api/rdv/${id}`, { ...essai, heure: '16:30' });
verifier('PUT', '/api/rdv/:id', r.statut, 200);

r = await appeler('DELETE', `/api/rdv/${id}`);
verifier('DELETE', '/api/rdv/:id', r.statut, 200);

r = await appeler('GET', `/api/rdv/${id}`);
verifier('GET', '/api/rdv/:id (supprimé)', r.statut, 404);

const bilan = `${reussis}/${total} OK`;
console.log(reussis === total ? vert(bilan) : rouge(bilan));
process.exitCode = reussis === total ? 0 : 1;
