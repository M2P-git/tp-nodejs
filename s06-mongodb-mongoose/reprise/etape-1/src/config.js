// src/config.js : les réglages, lus dans l'environnement (.env)
export const config = {
  port: Number(process.env.PORT ?? 3000),
  fichierRdv: process.env.FICHIER_RDV ?? 'rdv.json',
  mongoUrl: process.env.MONGO_URL ?? 'mongodb://localhost:27017/rdv_hub',
};
