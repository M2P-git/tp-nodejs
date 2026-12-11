// src/server.js : se connecte à MongoDB, puis démarre le serveur HTTP
import app from './app.js';
import { config } from './config.js';
import { connecter } from './db.js';

try {
  await connecter();
} catch (err) {
  console.error(`MongoDB injoignable : ${err.message}`);
  console.error('Vérifiez que MongoDB est démarré, puis MONGO_URL dans .env');
  process.exit(1);
}

app.listen(config.port, (err) => {
  if (err) throw err;
  console.log(`Serveur prêt sur http://localhost:${config.port}`);
});
