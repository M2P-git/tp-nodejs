// src/app.js : l'application Express
import express from 'express';
import * as rdvModel from './models/rdv.model.js';

const app = express();
app.use(express.json());

// la liste des rendez-vous, triée par date puis par heure
app.get('/api/rdv', async (req, res) => {
  console.log(new Date().toISOString(), 'GET /api/rdv');
  res.json(await rdvModel.lister());
});

// un rendez-vous
app.get('/api/rdv/:id', async (req, res) => {
  console.log(new Date().toISOString(), 'GET /api/rdv/' + req.params.id);
  const r = await rdvModel.trouver(req.params.id);
  if (!r) {
    return res.status(404).send('<h1>Rendez-vous introuvable</h1>');
  }
  res.json(r);
});

// prendre un rendez-vous
app.post('/api/rdv', async (req, res) => {
  console.log(new Date().toISOString(), 'POST /api/rdv');
  const { client, date, heure, prestation } = req.body;
  if (!client || !date || !heure || !prestation) {
    return res.status(400).send('Il manque des informations');
  }
  if (typeof heure !== 'string' || heure < '09:00' || heure >= '18:00') {
    return res.status(400).send('Le salon est fermé à ' + heure);
  }
  let prix;
  if (prestation === 'coupe') prix = 15;
  else if (prestation === 'couleur') prix = 40;
  else if (prestation === 'barbe') prix = 10;
  else if (prestation === 'brushing') prix = 20;
  else if (prestation === 'soin') prix = 25;
  else return res.status(400).send('Prestation inconnue');
  const pris = await rdvModel.trouverParCreneau(date, heure);
  if (pris) {
    return res.status(409).json({ msg: 'créneau déjà pris' });
  }
  const r = await rdvModel.ajouter(
    { client, date, heure, prestation, prix, statut: 'confirme' });
  res.status(201).json(r);
});

// modifier un rendez-vous
app.put('/api/rdv/:id', async (req, res) => {
  console.log(new Date().toISOString(), 'PUT /api/rdv/' + req.params.id);
  try {
    const { client, date, heure, prestation } = req.body;
    if (!client || !date || !heure || !prestation) {
      return res.status(400).json({ message: 'champs manquants' });
    }
    if (typeof heure !== 'string' || heure < '09:00' || heure >= '18:00') {
      return res.status(400).json({ message: 'salon fermé' });
    }
    let prix;
    if (prestation === 'coupe') prix = 15;
    else if (prestation === 'couleur') prix = 40;
    else if (prestation === 'barbe') prix = 10;
    else if (prestation === 'brushing') prix = 20;
    else if (prestation === 'soin') prix = 25;
    else return res.status(400).json({ message: 'prestation ?' });
    if (!(await rdvModel.trouver(req.params.id))) {
      return res.status(404).json({ message: 'introuvable' });
    }
    const pris = await rdvModel.trouverParCreneau(date, heure);
    if (pris && pris.id !== req.params.id) {
      return res.status(409).json({ message: 'déjà pris' });
    }
    const r = await rdvModel.modifier(req.params.id,
      { client, date, heure, prestation, prix });
    res.json(r);
  } catch (e) {
    res.status(500).send(e.stack);
  }
});

// annuler (supprimer) un rendez-vous
app.delete('/api/rdv/:id', async (req, res) => {
  console.log(new Date().toISOString(), 'DELETE /api/rdv/' + req.params.id);
  if (!(await rdvModel.supprimer(req.params.id))) {
    return res.status(404).json({ erreur: 'Not found' });
  }
  res.json({ supprime: req.params.id });
});

export default app;
