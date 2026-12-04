import { ErreurMetier } from './erreurs.mjs';

export const OUVERTURE = '09:00';
export const FERMETURE = '19:00';

// Modèle limité à un salon, une ressource et une journée, comme en S4.
export function creerRdv(client, heure) {
  if (typeof client !== 'string' || !client.trim() || client.trim().length > 60
      || typeof heure !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(heure)) {
    throw new ErreurMetier('DONNEES_INVALIDES', 'Client ou heure invalide');
  }
  if (heure < OUVERTURE || heure >= FERMETURE || !heure.endsWith(':00')) {
    throw new ErreurMetier('DONNEES_INVALIDES', 'Choisir une heure pile entre 09:00 et 18:00');
  }
  return { client: client.trim(), heure };
}

export function estLibre(rdvs, heure) {
  return !rdvs.some((rdv) => rdv.heure === heure);
}

export function trier(rdvs) {
  return [...rdvs].sort((a, b) => a.heure.localeCompare(b.heure));
}
