// src/controllers/rdv.controller.js : lire la requête, envoyer la réponse
import * as service from '../services/rdv.service.js';

export async function lister(req, res) {
  res.json(await service.listerRdv(req.query));
}

export async function trouver(req, res) {
  res.json(await service.trouverRdv(req.params.id));
}

export async function creer(req, res) {
  res.status(201).json(await service.creerRdv(req.body));
}

export async function modifier(req, res) {
  res.json(await service.modifierRdv(req.params.id, req.body));
}

export async function supprimer(req, res) {
  await service.supprimerRdv(req.params.id);
  res.json({ supprime: req.params.id });
}

export async function annuler(req, res) {
  res.json(await service.annulerRdv(req.params.id));
}
