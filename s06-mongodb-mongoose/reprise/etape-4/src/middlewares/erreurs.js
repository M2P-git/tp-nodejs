// src/middlewares/erreurs.js : toutes les erreurs, au même endroit
import { ErreurHttp } from '../utils/erreur-http.js';

export function routeInconnue(req, res) {
  res.status(404).json({
    erreur: `Route inconnue : ${req.method} ${req.originalUrl}`,
  });
}

// les erreurs de Mongoose et de MongoDB, traduites en erreurs HTTP
function traduire(err) {
  if (err.name === 'ValidationError') {
    const champs = Object.keys(err.errors).join(', ');
    return new ErreurHttp(400, `Champs invalides : ${champs}`);
  }
  if (err.name === 'CastError') {
    return new ErreurHttp(400, `Identifiant invalide : ${err.value}`);
  }
  if (err.code === 11000) {
    const { date, heure } = err.keyValue;
    return new ErreurHttp(409, `Le créneau du ${date} à ${heure} est pris`);
  }
  return err;
}

// quatre paramètres : Express reconnaît un gestionnaire d'erreurs
export function gererErreurs(erreur, req, res, next) {
  const err = traduire(erreur);
  const status = err.status ?? 500;
  if (status >= 500) {
    console.error(err);
    return res.status(500).json({ erreur: 'Erreur interne du serveur' });
  }
  res.status(status).json({ erreur: err.message });
}
