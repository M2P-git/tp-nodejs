export class ErreurMetier extends Error {
  constructor(code, message, details) {
    super(message);
    this.name = 'ErreurMetier';
    this.code = code;
    this.details = details;
  }
}

export function pageIntrouvable(req, res) {
  res.status(404).json({ erreur: 'Route inconnue', code: 'ROUTE_INTROUVABLE' });
}

export function gestionErreurs(journal = console) {
  return (err, req, res, next) => {
    if (res.headersSent) return next(err);
    // ATELIER 2 : distinguer erreurs métier, JSON invalide, corps trop grand et panne.
    // DONNEES_INVALIDES : 400 ; CRENEAU_OCCUPE : 409 ; AUCUN_RDV : 404.
    // Préserver ce dernier cas générique sans révéler err.message au client.
    journal.error(err);
    res.status(500).json({ erreur: 'Erreur interne', code: 'ERREUR_INTERNE' });
  };
}
