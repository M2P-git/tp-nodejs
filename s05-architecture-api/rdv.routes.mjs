import { Router } from 'express';
import { validerRdv } from './validation.mjs';

export function creerRoutesRdv(service) {
  const router = Router();
  router.get('/', async (req, res) => {
    res.json(await service.lister());
  });
  // ATELIER 1 : appeler service.prochain() et renvoyer le rendez-vous.
  router.get('/prochain', (req, res) => {
    res.status(501).json({ erreur: 'Route à compléter', code: 'A_COMPLETER' });
  });
  router.post('/', validerRdv, async (req, res) => {
    res.status(201).json(await service.reserver(req.body));
  });
  router.delete('/:client', async (req, res) => {
    res.json(await service.annuler(req.params.client));
  });
  return router;
}
