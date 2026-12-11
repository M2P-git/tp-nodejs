// src/middlewares/erreurs.js : toutes les erreurs, au même endroit
export function routeInconnue(req, res) {
  res.status(404).json({
    erreur: `Route inconnue : ${req.method} ${req.originalUrl}`,
  });
}

// quatre paramètres : Express reconnaît un gestionnaire d'erreurs
export function gererErreurs(err, req, res, next) {
  const status = err.status ?? 500;
  if (status >= 500) {
    console.error(err);
    return res.status(500).json({ erreur: 'Erreur interne du serveur' });
  }
  res.status(status).json({ erreur: err.message });
}
