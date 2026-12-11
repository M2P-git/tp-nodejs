// src/models/rdv.model.js : lire et écrire les rendez-vous (MongoDB)
import mongoose from 'mongoose';

// le schéma : les champs d'un rendez-vous, leur type et leurs règles
const rdvSchema = new mongoose.Schema(
  {
    client: { type: String, required: true, trim: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    heure: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    prestation: {
      type: String,
      required: true,
      enum: ['coupe', 'couleur', 'barbe', 'brushing', 'soin'],
    },
    prix: { type: Number, required: true, min: 0 },
    statut: { type: String, enum: ['confirme', 'annule'], default: 'confirme' },
  },
  {
    versionKey: false, // pas de champ __v dans les documents
    toJSON: {
      virtuals: true, // ajoute id : le _id sous forme de texte
      transform: (doc, json) => {
        delete json._id; // les réponses gardent la forme de la séance 5
        return json;
      },
    },
  },
);

// un seul rendez-vous confirmé par créneau : MongoDB le garantit
rdvSchema.index(
  { date: 1, heure: 1 },
  { unique: true, partialFilterExpression: { statut: 'confirme' } },
);

// le modèle : la collection rdv, avec ses méthodes (find, create...)
const Rdv = mongoose.model('Rdv', rdvSchema, 'rdv');

// l'index est créé au démarrage ; des doublons déjà en base l'empêchent
Rdv.init().catch((err) => {
  console.error(`Index refusé par MongoDB : ${err.message}`);
});

// filtre : les critères ; saut et limite : la page (limite 0 : tout)
export async function lister(filtre = {}, saut = 0, limite = 0) {
  return Rdv.find(filtre).sort({ date: 1, heure: 1 })
    .skip(saut).limit(limite);
}

export async function trouver(id) {
  return Rdv.findById(id);
}

// le rendez-vous actif (non annulé) qui occupe ce créneau, ou null
export async function trouverParCreneau(date, heure) {
  return Rdv.findOne({ date, heure, statut: { $ne: 'annule' } });
}

export async function ajouter(rdv) {
  return Rdv.create(rdv);
}

export async function modifier(id, champs) {
  return Rdv.findByIdAndUpdate(id, champs, {
    returnDocument: 'after', // renvoyer le document modifié
    runValidators: true, // appliquer le schéma aussi aux modifications
  });
}

export async function supprimer(id) {
  const supprime = await Rdv.findByIdAndDelete(id);
  return supprime !== null;
}
