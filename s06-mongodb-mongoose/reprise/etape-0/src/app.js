// src/app.js : assemble l'application Express
import express from 'express';
import { journal } from './middlewares/journal.js';
import { routeInconnue, gererErreurs } from './middlewares/erreurs.js';
import rdvRoutes from './routes/rdv.routes.js';

const app = express();
app.use(journal);
app.use(express.json());
app.use('/api/rdv', rdvRoutes);
app.use(routeInconnue);
app.use(gererErreurs);

export default app;
