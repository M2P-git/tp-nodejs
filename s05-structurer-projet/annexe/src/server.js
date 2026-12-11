// src/server.js : démarre le serveur HTTP
import app from './app.js';
import { config } from './config.js';

app.listen(config.port, (err) => {
  if (err) throw err;
  console.log(`Serveur prêt sur http://localhost:${config.port}`);
});
