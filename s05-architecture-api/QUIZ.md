# Quiz individuel du mois 1

30 minutes, 20 points, sans correction ouverte. Répondre dans un fichier ou sur papier.

1. **Exécution (4 points).** Donner l'ordre exact de A, B, C et D, puis expliquer pourquoi B ne s'affiche pas immédiatement.

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
```

2. **Modules et projet (4 points).** `serveur.mjs` importe une fonction exportée avec `export function charger() { ... }` dans `stockage.mjs`. Écrire l'import. Quels fichiers parmi `package.json`, `package-lock.json`, `node_modules` doit-on conserver dans Git ? Quelle commande reconstruit les dépendances à partir du verrou ?

3. **HTTP (4 points).** Donner un statut et une justification pour : réservation valide, heure déjà prise, client absent, disque indisponible. Une même réponse peut-elle être à la fois un 201 et un 409 ?

4. **Entrées et affichage (4 points).** Quel middleware transforme le corps JSON en objet ? Pourquoi ne faut-il pas injecter un prénom dans `innerHTML` ? Une vérification faite seulement dans le formulaire suffit-elle pour l'API ?

5. **Lecture de code (4 points).** Le serveur vérifie un créneau, puis le réserve avec deux appels asynchrones. Deux clients choisissent simultanément 10:00. Expliquer un scénario dans lequel les deux sont acceptés. Le fait que Node.js exécute JavaScript sur un thread principal empêche-t-il ce scénario ?
