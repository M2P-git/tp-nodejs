// outils/course.js : deux clientes réservent le même créneau au même instant
// (fichier fourni, à ne pas modifier). Serveur lancé, puis :
//   npm.cmd run course
try {
  process.loadEnvFile(); // lit .env s'il existe
} catch {
  // pas de fichier .env : le port par défaut, 3000
}
const base = `http://localhost:${process.env.PORT ?? 3000}/api/rdv`;
const creneau = { date: '2026-12-31', heure: '10:00', prestation: 'coupe' };
const vert = (texte) => `\x1b[32m${texte}\x1b[0m`;
const rouge = (texte) => `\x1b[31m${texte}\x1b[0m`;

async function reserver(client) {
  const reponse = await fetch(base, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ client, ...creneau }),
  });
  return { client, statut: reponse.status, json: await reponse.json() };
}

let resultats;
try {
  // deux connexions ouvertes d'avance : les deux POST arriveront ensemble
  const ouvrir = async () => (await fetch(base)).text();
  await Promise.all([ouvrir(), ouvrir()]);
  // les deux requêtes partent ensemble, sans attendre la première réponse
  resultats = await Promise.all([reserver('Course A'), reserver('Course B')]);
} catch {
  console.log(rouge(`Le serveur ne répond pas sur ${base}.`));
  console.log('Lancez-le dans un autre terminal : npm.cmd run dev');
  process.exit(1);
}

const { date, heure } = creneau;
console.log(`Deux réservations en même temps : le ${date} à ${heure}`);
for (const r of resultats) {
  console.log(`  ${r.client} : ${r.statut} ${JSON.stringify(r.json)}`);
}
const codes = resultats.map((r) => r.statut).sort().join(' et ');
if (codes === '201 et 201') {
  console.log(rouge('Deux rendez-vous sur le même créneau : bug !'));
} else if (codes === '201 et 409') {
  console.log(vert('Un seul rendez-vous, puis un refus clair : parfait.'));
} else {
  console.log(rouge(`Codes reçus : ${codes} (attendu : 201 et 409)`));
}
const reservees = resultats.filter((r) => r.statut === 201);

// ménage : on supprime ce que la course a créé
for (const r of reservees) {
  await fetch(`${base}/${r.json.id}`, { method: 'DELETE' });
}
