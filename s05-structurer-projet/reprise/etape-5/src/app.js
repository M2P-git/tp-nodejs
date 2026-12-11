// src/app.js : l'application Express
import express from 'express';
import * as service from './services/rdv.service.js';

const app = express();
app.use(express.json());

// la liste des rendez-vous, triée par date puis par heure
app.get('/api/rdv', async (req, res) => {
  console.log(new Date().toISOString(), 'GET /api/rdv');
  res.json(await service.listerRdv());
});

// un rendez-vous
app.get('/api/rdv/:id', async (req, res) => {
  console.log(new Date().toISOString(), 'GET /api/rdv/' + req.params.id);
  try {
    res.json(await service.trouverRdv(req.params.id));
  } catch (err) {
    res.status(err.status ?? 500).json({ erreur: err.message });
  }
});

// prendre un rendez-vous
app.post('/api/rdv', async (req, res) => {
  console.log(new Date().toISOString(), 'POST /api/rdv');
  try {
    res.status(201).json(await service.creerRdv(req.body));
  } catch (err) {
    res.status(err.status ?? 500).json({ erreur: err.message });
  }
});

// modifier un rendez-vous
app.put('/api/rdv/:id', async (req, res) => {
  console.log(new Date().toISOString(), 'PUT /api/rdv/' + req.params.id);
  try {
    res.json(await service.modifierRdv(req.params.id, req.body));
  } catch (err) {
    res.status(err.status ?? 500).json({ erreur: err.message });
  }
});

// annuler (supprimer) un rendez-vous
app.delete('/api/rdv/:id', async (req, res) => {
  console.log(new Date().toISOString(), 'DELETE /api/rdv/' + req.params.id);
  try {
    await service.supprimerRdv(req.params.id);
    res.json({ supprime: req.params.id });
  } catch (err) {
    res.status(err.status ?? 500).json({ erreur: err.message });
  }
});

export default app;
