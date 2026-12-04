// serveur.mjs
import express from 'express';
import { creerRdv, estLibre, trier, OUVERTURE, FERMETURE } from './agenda.mjs';
import { charger, sauver } from './stockage.mjs';

const app = express();
app.use(express.static('public'));
app.use(express.json());

app.get('/rdv', (req, res) => {
  res.json(trier(charger()));
});

app.get('/horaires', (req, res) => {
  res.json({ ouverture: OUVERTURE, fermeture: FERMETURE });
});

app.delete('/rdv/:client', (req, res) => {
  const rdvs = charger();
  const restants = rdvs.filter((rdv) => rdv.client !== req.params.client);
  sauver(restants);
  res.json({ annules: rdvs.length - restants.length });
});

app.post('/rdv', (req, res) => {
  const rdvs = charger();
  try {
    const rdv = creerRdv(req.body.client, req.body.heure);
    if (!estLibre(rdvs, rdv.heure)) {
      const erreur = `Le créneau de ${rdv.heure} est déjà pris`;
      return res.status(409).json({ erreur });
    }
    rdvs.push(rdv);
    sauver(rdvs);
    res.status(201).json(rdv);
  } catch (err) {
    res.status(400).json({ erreur: err.message });
  }
});

app.listen(3000, (err) => {
  if (err) throw err;
  console.log('Serveur prêt : http://localhost:3000');
});
