// src/server.js : démarre le serveur HTTP
import app from './app.js';

app.listen(3000, (err) => {
  if (err) throw err;
  console.log('Serveur prêt sur http://localhost:3000');
});
