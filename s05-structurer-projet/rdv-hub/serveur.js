// serveur.js : l'API du salon RDV-Hub, tout dans un seul fichier
import express from 'express';
import fs from 'node:fs';
import { randomUUID } from 'node:crypto';

const app = express();
app.use(express.json());

// la liste des rendez-vous, triée par date puis par heure
app.get('/api/rdv', (req, res) => {
  console.log(new Date().toISOString(), 'GET /api/rdv');
  const liste = JSON.parse(fs.readFileSync('rdv.json', 'utf8'));
  liste.sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure));
  res.json(liste);
});

// un rendez-vous
app.get('/api/rdv/:id', (req, res) => {
  console.log(new Date().toISOString(), 'GET /api/rdv/' + req.params.id);
  const liste = JSON.parse(fs.readFileSync('rdv.json', 'utf8'));
  const r = liste.find((x) => x.id === req.params.id);
  if (!r) {
    return res.status(404).send('<h1>Rendez-vous introuvable</h1>');
  }
  res.json(r);
});

// prendre un rendez-vous
app.post('/api/rdv', (req, res) => {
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
  const liste = JSON.parse(fs.readFileSync('rdv.json', 'utf8'));
  const pris = liste.find((x) =>
    x.date === date && x.heure === heure && x.statut !== 'annule');
  if (pris) {
    return res.status(409).json({ msg: 'créneau déjà pris' });
  }
  const r = {
    id: randomUUID().slice(0, 8),
    client, date, heure, prestation, prix,
    statut: 'confirme',
  };
  liste.push(r);
  fs.writeFileSync('rdv.json', JSON.stringify(liste, null, 2));
  res.status(201).json(r);
});

// modifier un rendez-vous
app.put('/api/rdv/:id', (req, res) => {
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
    const liste = JSON.parse(fs.readFileSync('rdv.json', 'utf8'));
    const i = liste.findIndex((x) => x.id === req.params.id);
    if (i === -1) {
      return res.status(404).json({ message: 'introuvable' });
    }
    const pris = liste.find((x) => x.id !== req.params.id &&
      x.date === date && x.heure === heure && x.statut !== 'annule');
    if (pris) {
      return res.status(409).json({ message: 'déjà pris' });
    }
    liste[i] = { ...liste[i], client, date, heure, prestation, prix };
    fs.writeFileSync('rdv.json', JSON.stringify(liste, null, 2));
    res.json(liste[i]);
  } catch (e) {
    res.status(500).send(e.stack);
  }
});

// annuler (supprimer) un rendez-vous
app.delete('/api/rdv/:id', (req, res) => {
  console.log(new Date().toISOString(), 'DELETE /api/rdv/' + req.params.id);
  const liste = JSON.parse(fs.readFileSync('rdv.json', 'utf8'));
  const reste = liste.filter((x) => x.id !== req.params.id);
  if (reste.length === liste.length) {
    return res.status(404).json({ erreur: 'Not found' });
  }
  fs.writeFileSync('rdv.json', JSON.stringify(reste, null, 2));
  res.json({ supprime: req.params.id });
});

app.listen(3000, (err) => {
  if (err) throw err;
  console.log('Serveur prêt sur http://localhost:3000');
});
