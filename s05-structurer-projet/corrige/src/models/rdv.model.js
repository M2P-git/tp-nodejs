// src/models/rdv.model.js : lire et écrire les rendez-vous (fichier JSON)
import { readFile, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { config } from '../config.js';

async function lire() {
  const texte = await readFile(config.fichierRdv, 'utf8');
  return JSON.parse(texte);
}

async function ecrire(liste) {
  await writeFile(config.fichierRdv, JSON.stringify(liste, null, 2));
}

export async function lister() {
  const liste = await lire();
  return liste.sort((a, b) =>
    (a.date + a.heure).localeCompare(b.date + b.heure));
}

export async function trouver(id) {
  const liste = await lire();
  return liste.find((r) => r.id === id) ?? null;
}

// le rendez-vous actif (non annulé) qui occupe ce créneau, ou null
export async function trouverParCreneau(date, heure) {
  const liste = await lire();
  return liste.find((r) =>
    r.date === date && r.heure === heure && r.statut !== 'annule') ?? null;
}

export async function ajouter(rdv) {
  const liste = await lire();
  const nouveau = { id: randomUUID().slice(0, 8), ...rdv };
  liste.push(nouveau);
  await ecrire(liste);
  return nouveau;
}

export async function modifier(id, champs) {
  const liste = await lire();
  const i = liste.findIndex((r) => r.id === id);
  if (i === -1) return null;
  liste[i] = { ...liste[i], ...champs };
  await ecrire(liste);
  return liste[i];
}

export async function supprimer(id) {
  const liste = await lire();
  const reste = liste.filter((r) => r.id !== id);
  if (reste.length === liste.length) return false;
  await ecrire(reste);
  return true;
}
