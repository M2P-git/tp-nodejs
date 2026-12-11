// outils/charger.js : remet les 40 rendez-vous de donnees/rdv.json dans
// MongoDB (fichier fourni, à ne pas modifier). Après l'étape 1 :
//   npm.cmd run charger
import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';

const url = process.env.MONGO_URL ?? 'mongodb://localhost:27017/rdv_hub';
const texte = await readFile('donnees/rdv.json', 'utf8');
// EJSON : le JSON de MongoDB, qui garde les ObjectId ({ "$oid": "..." })
const documents = mongoose.mongo.BSON.EJSON.parse(texte);

try {
  await mongoose.connect(url, { serverSelectionTimeoutMS: 3000 });
  const collection = mongoose.connection.db.collection('rdv');
  const avant = await collection.deleteMany({});
  const apres = await collection.insertMany(documents);
  console.log(`Base ${mongoose.connection.name}, collection rdv :`);
  console.log(`  ${avant.deletedCount} documents supprimés`);
  console.log(`  ${apres.insertedCount} documents chargés`);
} catch (err) {
  console.error(`MongoDB injoignable (${url}) : ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
