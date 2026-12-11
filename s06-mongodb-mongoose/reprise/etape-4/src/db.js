// src/db.js : la connexion à MongoDB, ouverte une seule fois au démarrage
import mongoose from 'mongoose';
import { config } from './config.js';

export async function connecter() {
  await mongoose.connect(config.mongoUrl, {
    serverSelectionTimeoutMS: 3000, // abandonner après 3 secondes
  });
  console.log(`MongoDB connecté : base ${mongoose.connection.name}`);
}
