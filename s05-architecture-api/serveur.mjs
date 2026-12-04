import { creerApp } from './app.mjs';

creerApp().listen(3000, '127.0.0.1', (err) => {
  if (err) throw err;
  console.log('Serveur prêt : http://localhost:3000');
});
