import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { once } from 'node:events';
import { creerApp } from '../app.mjs';
import { creerStockage } from '../stockage.mjs';

async function demarrer(t, initial = []) {
  const dossier = await mkdtemp(join(tmpdir(), 'rdv-s05-test-'));
  assert.ok(resolve(dossier).startsWith(resolve(tmpdir()) + sep));
  const fichier = join(dossier, 'rdv.json');
  await writeFile(fichier, JSON.stringify(initial));
  const erreurs = [];
  const stockage = creerStockage(fichier);
  const app = creerApp({ stockage, journal: { log() {}, error(err) { erreurs.push(err); } } });
  const serveur = app.listen(0, '127.0.0.1');
  await once(serveur, 'listening');
  t.after(async () => {
    await new Promise((fin, echec) => serveur.close((err) => err ? echec(err) : fin()));
    await rm(dossier, { recursive: true, force: true });
  });
  const url = `http://127.0.0.1:${serveur.address().port}`;
  const appel = async (chemin, options) => {
    const reponse = await fetch(url + chemin, options);
    return { statut: reponse.status, corps: await reponse.json(), type: reponse.headers.get('content-type') };
  };
  const poster = (corps) => appel('/rdv', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps) });
  return { appel, poster, fichier, erreurs };
}

test('Socle : santé, horaires et liste triée restent disponibles', async (t) => {
  const { appel } = await demarrer(t, [{ client: 'Awa', heure: '14:00' }, { client: 'Lina', heure: '10:00' }]);
  assert.deepEqual((await appel('/sante')).corps, { statut: 'ok' });
  assert.deepEqual((await appel('/horaires')).corps, { ouverture: '09:00', fermeture: '19:00' });
  const r = await appel('/rdv');
  assert.equal(r.statut, 200);
  assert.deepEqual(r.corps.map(x => x.heure), ['10:00', '14:00']);
});

test('Atelier 1 : GET /rdv/prochain renvoie le premier rendez-vous', async (t) => {
  const { appel } = await demarrer(t, [{ client: 'Awa', heure: '14:00' }, { client: 'Lina', heure: '10:00' }]);
  const r = await appel('/rdv/prochain');
  assert.equal(r.statut, 200);
  assert.deepEqual(r.corps, { client: 'Lina', heure: '10:00' });
});

test('Atelier 1 : aucun prochain rendez-vous donne 404 en JSON', async (t) => {
  const { appel } = await demarrer(t);
  const r = await appel('/rdv/prochain');
  assert.equal(r.statut, 404);
  assert.equal(r.corps.code, 'AUCUN_RDV');
});

test('Atelier 2 : une route inconnue donne 404 en JSON', async (t) => {
  const { appel } = await demarrer(t);
  const r = await appel('/absent');
  assert.equal(r.statut, 404);
  assert.match(r.type, /application\/json/);
  assert.deepEqual(r.corps, { erreur: 'Route inconnue', code: 'ROUTE_INTROUVABLE' });
});

test('Atelier 2 : le conflit est 409 et ne modifie pas le fichier', async (t) => {
  const { poster, fichier } = await demarrer(t, [{ client: 'Awa', heure: '10:00' }]);
  const avant = await readFile(fichier, 'utf8');
  const r = await poster({ client: 'Lina', heure: '10:00' });
  assert.equal(r.statut, 409);
  assert.equal(r.corps.code, 'CRENEAU_OCCUPE');
  assert.equal(await readFile(fichier, 'utf8'), avant);
});

for (const [nom, donnees] of [
  ['client absent', { heure: '10:00' }],
  ['client numérique', { client: 42, heure: '10:00' }],
  ['client vide', { client: '   ', heure: '10:00' }],
  ['heure numérique', { client: 'Lina', heure: 10 }],
  ['minutes impossibles', { client: 'Lina', heure: '10:99' }],
  ['hors horaires', { client: 'Lina', heure: '19:00' }],
  ['demi-heure', { client: 'Lina', heure: '10:30' }],
  ['champ non prévu', { client: 'Lina', heure: '10:00', admin: true }],
  ['corps nul', null],
]) {
  test(`Atelier 3 : ${nom} donne 400 sans enregistrer`, async (t) => {
    const { poster, fichier } = await demarrer(t);
    const r = await poster(donnees);
    assert.equal(r.statut, 400);
    assert.equal(r.corps.code, 'DONNEES_INVALIDES');
    assert.deepEqual(JSON.parse(await readFile(fichier, 'utf8')), []);
  });
}

test('Atelier 3 : le client valide est nettoyé puis enregistré avec 201', async (t) => {
  const { poster, fichier } = await demarrer(t);
  const r = await poster({ client: '  Élodie  ', heure: '09:00' });
  assert.equal(r.statut, 201);
  assert.deepEqual(r.corps, { client: 'Élodie', heure: '09:00' });
  assert.deepEqual(JSON.parse(await readFile(fichier, 'utf8')), [r.corps]);
});

test('Atelier 2 : un JSON mal formé donne 400, pas 500', async (t) => {
  const { appel } = await demarrer(t);
  const r = await appel('/rdv', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
  assert.equal(r.statut, 400);
  assert.equal(r.corps.code, 'JSON_INVALIDE');
});

test('Atelier 2 : un corps trop gros donne 413', async (t) => {
  const { poster } = await demarrer(t);
  const r = await poster({ client: 'x'.repeat(9000), heure: '10:00' });
  assert.equal(r.statut, 413);
  assert.equal(r.corps.code, 'CORPS_TROP_GRAND');
});

test('Atelier 2 : une panne de stockage donne 500 sans fuite et le serveur continue', async (t) => {
  const { appel, fichier, erreurs } = await demarrer(t);
  await writeFile(fichier, 'JSON corrompu /chemin/prive');
  const r = await appel('/rdv');
  assert.equal(r.statut, 500);
  assert.deepEqual(r.corps, { erreur: 'Erreur interne', code: 'ERREUR_INTERNE' });
  assert.equal(erreurs.length, 1);
  assert.equal((await appel('/sante')).statut, 200);
});

test('Régression S4 : annuler un client conserve les autres rendez-vous', async (t) => {
  const { appel } = await demarrer(t, [{ client: 'Awa', heure: '10:00' }, { client: 'Lina', heure: '11:00' }]);
  const r = await appel('/rdv/Awa', { method: 'DELETE' });
  assert.deepEqual(r.corps, { annules: 1 });
  assert.deepEqual((await appel('/rdv')).corps, [{ client: 'Lina', heure: '11:00' }]);
});

test('Infrastructure fournie : deux réservations concurrentes donnent 201 et 409', async (t) => {
  const { poster, appel } = await demarrer(t);
  const reponses = await Promise.all([
    poster({ client: 'Awa', heure: '10:00' }), poster({ client: 'Lina', heure: '10:00' }),
  ]);
  assert.deepEqual(reponses.map(x => x.statut).sort(), [201, 409]);
  assert.equal((await appel('/rdv')).corps.length, 1);
});

test('Infrastructure fournie : deux créneaux différents restent enregistrés', async (t) => {
  const { poster, appel } = await demarrer(t);
  const reponses = await Promise.all([
    poster({ client: 'Awa', heure: '10:00' }), poster({ client: 'Lina', heure: '11:00' }),
  ]);
  assert.deepEqual(reponses.map(x => x.statut), [201, 201]);
  assert.equal((await appel('/rdv')).corps.length, 2);
});
