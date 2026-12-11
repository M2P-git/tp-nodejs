// src/routes/rdv.routes.js : quelle URL appelle quelle fonction
import { Router } from 'express';
import * as controleur from '../controllers/rdv.controller.js';

const router = Router();

router.get('/', controleur.lister);
router.get('/:id', controleur.trouver);
router.post('/', controleur.creer);
router.put('/:id', controleur.modifier);
router.delete('/:id', controleur.supprimer);
router.patch('/:id/annuler', controleur.annuler);

export default router;
