// src/services/rdv.service.js : les règles du salon
import * as rdvModel from '../models/rdv.model.js';
import { ErreurHttp } from '../utils/erreur-http.js';

const OUVERTURE = '09:00';
const FERMETURE = '18:00';
const TARIFS = { coupe: 15, couleur: 40, barbe: 10, brushing: 20, soin: 25 };
const PAR_PAGE = 10; // rendez-vous par page

// vérifie une demande et renvoie les champs à enregistrer
function valider(demande) {
  const { client, date, heure, prestation } = demande ?? {};
  // du texte et rien d'autre : un objet { "$gt": "" } serait un opérateur
  const textes = [client, date, heure, prestation];
  if (textes.some((t) => typeof t !== 'string' || t === '')) {
    throw new ErreurHttp(400,
      'client, date, heure et prestation sont obligatoires (texte)');
  }
  if (heure < OUVERTURE || heure >= FERMETURE) {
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

// GET /api/rdv?prestation=coupe&prixMax=20&page=2 : le service bâtit le filtre
export async function listerRdv(criteres) {
  const { prestation, prixMax, page } = criteres;
  const filtre = {};
  if (prestation !== undefined) {
    if (!Object.hasOwn(TARIFS, prestation)) {
      throw new ErreurHttp(400, `Prestation inconnue : ${prestation}`);
    }
    filtre.prestation = prestation;
  }
  if (prixMax !== undefined) {
    const max = Number(prixMax);
    if (Number.isNaN(max)) {
      throw new ErreurHttp(400, `prixMax doit être un nombre : ${prixMax}`);
    }
    filtre.prix = { $lte: max };
  }
  if (page === undefined) {
    return rdvModel.lister(filtre); // sans page : toute la liste
  }
  const numero = Number(page);
  if (!Number.isInteger(numero) || numero < 1) {
    throw new ErreurHttp(400, `Page invalide : ${page}`);
  }
  return rdvModel.lister(filtre, (numero - 1) * PAR_PAGE, PAR_PAGE);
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
