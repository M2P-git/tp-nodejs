// src/services/rdv.service.js : les règles du salon
import * as rdvModel from '../models/rdv.model.js';
import { ErreurHttp } from '../utils/erreur-http.js';

const OUVERTURE = '09:00';
const FERMETURE = '18:00';
const TARIFS = { coupe: 15, couleur: 40, barbe: 10, brushing: 20, soin: 25 };

// vérifie une demande et renvoie les champs à enregistrer
function valider(demande) {
  const { client, date, heure, prestation } = demande ?? {};
  if (!client || !date || !heure || !prestation) {
    throw new ErreurHttp(400,
      'client, date, heure et prestation sont obligatoires');
  }
  if (typeof heure !== 'string' || heure < OUVERTURE || heure >= FERMETURE) {
    throw new ErreurHttp(400, `Le salon est fermé à ${heure}`);
  }
  if (!Object.hasOwn(TARIFS, prestation)) {
    throw new ErreurHttp(400, `Prestation inconnue : ${prestation}`);
  }
  return { client, date, heure, prestation, prix: TARIFS[prestation] };
}

// refuse un créneau déjà occupé par un autre rendez-vous actif
async function verifierCreneau(date, heure, id) {
  const occupant = await rdvModel.trouverParCreneau(date, heure);
  if (occupant && occupant.id !== id) {
    throw new ErreurHttp(409, `Le créneau du ${date} à ${heure} est pris`);
  }
}

export async function listerRdv() {
  return rdvModel.lister();
}

export async function trouverRdv(id) {
  const rdv = await rdvModel.trouver(id);
  if (!rdv) {
    throw new ErreurHttp(404, `Rendez-vous ${id} introuvable`);
  }
  return rdv;
}

export async function creerRdv(demande) {
  const rdv = valider(demande);
  await verifierCreneau(rdv.date, rdv.heure);
  return rdvModel.ajouter({ ...rdv, statut: 'confirme' });
}

export async function modifierRdv(id, demande) {
  const champs = valider(demande);
  await trouverRdv(id);
  await verifierCreneau(champs.date, champs.heure, id);
  return rdvModel.modifier(id, champs);
}

export async function supprimerRdv(id) {
  const supprime = await rdvModel.supprimer(id);
  if (!supprime) {
    throw new ErreurHttp(404, `Rendez-vous ${id} introuvable`);
  }
}

// atelier : annuler sans supprimer (le créneau redevient libre)
export async function annulerRdv(id) {
  await trouverRdv(id);
  return rdvModel.modifier(id, { statut: 'annule' });
}
