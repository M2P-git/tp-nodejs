import { creerRdv, trier } from './agenda.mjs';
import { ErreurMetier } from './erreurs.mjs';

export function creerServiceRdv(stockage) {
  return {
    async lister() {
      return trier(await stockage.charger());
    },
    async prochain() {
      const rdv = trier(await stockage.charger())[0];
      if (!rdv) throw new ErreurMetier('AUCUN_RDV', 'Aucun rendez-vous');
      return rdv;
    },
    async reserver(donnees) {
      const rdv = creerRdv(donnees?.client, donnees?.heure);
      const ajoute = await stockage.ajouterSiLibre(rdv);
      if (!ajoute) {
        throw new ErreurMetier('CRENEAU_OCCUPE', `Le créneau de ${rdv.heure} est déjà pris`);
      }
      return rdv;
    },
    annuler(client) {
      return stockage.annuler(client);
    },
  };
}
