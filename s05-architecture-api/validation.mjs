import { z } from 'zod';
import { ErreurMetier } from './erreurs.mjs';

// ATELIER 3 : compléter le schéma, puis utiliser safeParse dans le middleware.
export const schemaRdv = z.object({});

export function validerRdv(req, res, next) {
  // Refuser les données invalides avec une ErreurMetier DONNEES_INVALIDES.
  // Sur succès, remplacer req.body par resultat.data, puis continuer.
  next();
}
