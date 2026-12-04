// stockage.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const FICHIER = 'rdv.json';

export function charger() {
  if (!existsSync(FICHIER)) return [];
  return JSON.parse(readFileSync(FICHIER, 'utf8'));
}

export function sauver(rdvs) {
  writeFileSync(FICHIER, JSON.stringify(rdvs, null, 2));
}