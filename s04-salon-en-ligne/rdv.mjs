// rdv.mjs
import { creerRdv, trier } from './agenda.mjs';
import { charger, sauver } from './stockage.mjs';

const [commande, client, heure] = process.argv.slice(2);
const rdvs = charger();

if (commande === 'ajouter') {
  rdvs.push(creerRdv(client, heure));
  sauver(rdvs);
  console.log(`Ajouté : ${client} à ${heure} (${rdvs.length} au total)`);
} else if (commande === 'liste') {
  for (const rdv of trier(rdvs)) {
    console.log(`${rdv.heure}  ${rdv.client}`);
  }
} else if (commande === 'annuler') {
  const restants = rdvs.filter((rdv) => rdv.client !== client);
  sauver(restants);
  console.log(`Annulé : ${rdvs.length - restants.length} rendez-vous`);
}else {
  console.log('Usage : node rdv.mjs ajouter <client> <HH:MM> | liste');
  process.exitCode = 1;
}