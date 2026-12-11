// src/app.js : l'application Express
import express from 'express';
import * as service from './services/rdv.service.js';
import { journal } from './middlewares/journal.js';
import { routeInconnue, gererErreurs } from './middlewares/erreurs.js';

const app = express();
app.use(journal);
app.use(express.json());

app.get('/api/rdv', async (req, res) => {
  res.json(await service.listerRdv());
});

app.get('/api/rdv/:id', async (req, res) => {
  res.json(await service.trouverRdv(req.params.id));
});

app.post('/api/rdv', async (req, res) => {
  res.status(201).json(await service.creerRdv(req.body));
});

app.put('/api/rdv/:id', async (req, res) => {
  res.json(await service.modifierRdv(req.params.id, req.body));
});

app.delete('/api/rdv/:id', async (req, res) => {
  await service.supprimerRdv(req.params.id);
  res.json({ supprime: req.params.id });
});

app.use(routeInconnue);
app.use(gererErreurs);

export default app;
