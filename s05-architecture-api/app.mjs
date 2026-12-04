import express from 'express';
import { fileURLToPath } from 'node:url';
import { creerStockage } from './stockage.mjs';
import { creerServiceRdv } from './rdv.service.mjs';
import { creerRoutesRdv } from './rdv.routes.mjs';
import { OUVERTURE, FERMETURE } from './agenda.mjs';
import { pageIntrouvable, gestionErreurs } from './erreurs.mjs';

export function creerApp({ stockage = creerStockage(), journal = console } = {}) {
  const app = express();
  const service = creerServiceRdv(stockage);
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    // On n'enregistre ni le corps reçu, ni les données personnelles du client.
    const chemin = ['/rdv', '/sante', '/horaires', '/'].includes(req.path) ? req.path : '/autre';
    journal.log(req.method, chemin);
    next();
  });
  app.use(express.json({ limit: '8kb', strict: false }));
  app.use(express.static(fileURLToPath(new URL('./public', import.meta.url))));
  app.get('/sante', (req, res) => res.json({ statut: 'ok' }));
  app.get('/horaires', (req, res) => res.json({ ouverture: OUVERTURE, fermeture: FERMETURE }));
  app.use('/rdv', creerRoutesRdv(service));
  app.use(pageIntrouvable);
  app.use(gestionErreurs(journal));
  return app;
}
