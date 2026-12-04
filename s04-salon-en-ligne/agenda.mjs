// agenda.mjs
export const OUVERTURE = '09:00';
export const FERMETURE = '19:00';

export function creerRdv(client, heure) {
  if (!client || !heure || typeof heure !== 'string') {
    throw new Error('client et heure sont obligatoires');
  }
  if (heure < OUVERTURE || heure >= FERMETURE) {
    throw new Error(`Le salon est fermé à ${heure}`);
  }
  return { client, heure };
}

export function estLibre(rdvs, heure) {
  return !rdvs.some((rdv) => rdv.heure === heure);
}

export function trier(rdvs) {
  return [...rdvs].sort((a, b) => a.heure.localeCompare(b.heure));
}
