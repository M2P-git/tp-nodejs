# Séance 5 : organiser et fiabiliser notre API

**Durée : 3 h.** On garde le salon de la séance 4 : une journée, une ressource, dix heures pile de 09:00 à 18:00. Le projet complet de départ est fourni. Aucune copie de votre ancien `C:\rdv` n'est nécessaire.

## Préparer le PC avant le cours

Télécharger `tp-s05-depart.zip` depuis la première section des diapositives live, puis l'extraire. L'archive contient le dossier **`s05-architecture-api`**. Ouvrir ce dossier dans VS Code. Si vous avez récupéré le dépôt des TP, ouvrir directement `s05-architecture-api` dans ce dépôt.

Dans le terminal PowerShell de ce dossier :

```powershell
node --version
npm.cmd ci
npm.cmd run dev
```

Node.js **24 ou plus récent** est requis. `npm.cmd ci` demande Internet et installe exactement le verrou. Le seul nouveau paquet étudié est **`zod`** (validation des entrées) ; **`express`** est déjà connu. Ils sont tous deux déclarés dans le projet. Ne rien installer globalement. Sous macOS/Linux, remplacer `npm.cmd` par `npm`.

Dans un **deuxième terminal**, ouvert dans le même dossier :

```powershell
curl.exe -i http://localhost:3000/sante
curl.exe -i http://localhost:3000/rdv
```

Attendu au départ : **200** avec `{"statut":"ok"}`, puis **200** avec `[]`. `npm.cmd test` démarre ses propres serveurs et ne modifie pas votre `rdv.json`. Plusieurs tests échouent volontairement tant que les trois ateliers ne sont pas terminés.

Si le port 3000 est occupé, arrêter le serveur de S4 avec **Ctrl + C** dans son terminal. Garder votre ancien projet à part. Les commandes `curl.exe` utilisent des fichiers JSON : pas de problème de guillemets PowerShell.

## Les fichiers

| Fichier | Rôle | Travail demandé |
|---|---|---|
| `serveur.mjs` | démarrer l'écoute HTTP sur le PC | lire |
| `app.mjs` | placer les middlewares et monter les routes | lire et expliquer l'ordre |
| `rdv.routes.mjs` | traduire HTTP en appels au service | atelier 1 |
| `erreurs.mjs` | choisir le statut et le message publics | atelier 2 |
| `validation.mjs` | vérifier et nettoyer le corps reçu | atelier 3 |
| `rdv.service.mjs`, `agenda.mjs` | règles du salon | fournis, à lire |
| `stockage.mjs` | fichiers asynchrones et file de modifications | fourni, à expliquer |
| `public/`, `requetes/`, `tests/` | page web, corps JSON, vérifications | fournis |

## Déroulé des 180 minutes

| Minutes | Travail |
|---|---|
| 0–30 | quiz individuel du mois 1 (`QUIZ.md`) |
| 30–40 | lancement et constat du projet de départ |
| 40–65 | routeur, modules et parcours d'une requête |
| 65–80 | atelier 1 en binôme |
| 80–90 | pause |
| 90–115 | erreurs centralisées et atelier 2 |
| 115–140 | schéma Zod et atelier 3 |
| 140–155 | `await`, fichiers et limite des réservations concurrentes |
| 155–180 | recette, explication individuelle et ticket de sortie |

## Atelier 1 : une route utile (15 min)

Dans **`rdv.routes.mjs`**, compléter `GET /rdv/prochain`. `service.prochain()` existe déjà et renvoie une promesse. La route doit attendre son résultat puis répondre en JSON. Le chemin public ne doit pas devenir `/rdv/rdv/prochain`.

Avec Awa à 14:00 et Lina à 10:00, attendu : **200**, `{"client":"Lina","heure":"10:00"}`. Sur une liste vide, le service lève `AUCUN_RDV` : son statut sera corrigé à l'atelier 2.

```powershell
node --test --test-name-pattern="Atelier 1.*renvoie" tests/api.test.mjs
```

Avant de regarder la correction : prédire le chemin, puis écrire la fonction. En binôme, changer de personne au clavier à chaque atelier.

## Atelier 2 : une erreur n'est pas toujours une faute du client (25 min avec la démonstration)

Dans **`erreurs.mjs`**, compléter le gestionnaire à quatre paramètres. Les codes de `ErreurMetier` correspondent à :

| Cas | Statut | Code JSON |
|---|---|---|
| entrée refusée par le métier | 400 | `DONNEES_INVALIDES` |
| créneau occupé | 409 | `CRENEAU_OCCUPE` |
| aucun prochain rendez-vous | 404 | `AUCUN_RDV` |
| corps JSON mal formé (`err.type === 'entity.parse.failed'`) | 400 | `JSON_INVALIDE` |
| corps au-delà de 8 Ko (`entity.too.large`) | 413 | `CORPS_TROP_GRAND` |
| panne inattendue | 500 | `ERREUR_INTERNE` |

Format commun : **`{ "erreur": "message public", "code": "CODE_STABLE" }`**. Les détails d'une panne restent côté serveur. L'ordre dans `app.mjs` est : journal, parseur JSON, fichiers publics et routes, 404, gestionnaire d'erreurs.

```powershell
node --test --test-name-pattern="Atelier 2" tests/api.test.mjs
```

Le test de panne fournit volontairement un fichier corrompu dans un dossier temporaire. **Ne pas corrompre votre propre fichier de travail.** Résultat : 500 générique et `/sante` continue de répondre 200.

## Atelier 3 : valider avant de réserver (25 min avec la démonstration)

Dans **`validation.mjs`**, définir puis appliquer le schéma :

- `client` : texte, espaces retirés aux extrémités, 1 à 60 caractères.
- `heure` : texte au format `HH:MM`, avec des minutes de 00 à 59.
- Aucun champ supplémentaire : `.strict()`.
- `safeParse(req.body)` donne soit un succès et `data`, soit un échec et `error.issues`.
- En cas d'échec, appeler `next(new ErreurMetier('DONNEES_INVALIDES', 'Données invalides', details))` puis arrêter cette fonction avec `return`.
- En cas de succès, remplacer `req.body` par la valeur nettoyée, puis appeler `next()`.

Les horaires et les heures pile sont déjà vérifiés par le **métier**, dans `agenda.mjs`. Le schéma ne décide pas si un créneau est occupé. Garder `textContent` dans la page web : Zod ne remplace pas la protection contre le XSS.

```powershell
node --test --test-name-pattern="Atelier 3" tests/api.test.mjs
```

Cas de transfert : expliquer ce que deviennent `{ "client": "  Élodie  ", "heure": "09:00" }` et `{ "client": "Lina", "heure": "10:00", "admin": true }`.

## Recette finale

Après `npm.cmd test`, tous les tests doivent passer. Pour vérifier manuellement avec le serveur de développement, commencer avec un fichier `rdv.json` vide **dans ce projet de test**, puis :

```powershell
curl.exe -i --json '@requetes/lina.json' http://localhost:3000/rdv
curl.exe -i --json '@requetes/doublon.json' http://localhost:3000/rdv
curl.exe -i --json '@requetes/invalide.json' http://localhost:3000/rdv
curl.exe -i http://localhost:3000/rdv/prochain
curl.exe -i http://localhost:3000/absent
```

Attendu dans cet ordre : **201, 409, 400, 200, 404**. Ouvrir aussi http://localhost:3000 : la page de S4 reste utilisable. Un second envoi du même créneau produit 409.

## `await` : le point à expliquer

`readFile` vient de `node:fs/promises`. Pendant son attente, Node.js peut traiter d'autres requêtes. Le service attend son résultat avant de trier, et la route attend le service avant de répondre. `JSON.parse` et les calculs JavaScript restent synchrones.

Deux requêtes peuvent lire la même place libre si l'on remplace naïvement chaque lecture/écriture par `await`. Le stockage **fourni** met les opérations de lecture-vérification-écriture dans une file locale, puis remplace le fichier terminé. Cette garantie vaut pour **une instance dans un seul processus**. Plusieurs serveurs demanderont une garantie au niveau de la base de données. Les méthodes `charger()`, `ajouterSiLibre(rdv)` et `annuler(client)` isolent ce choix pour la suite avec MongoDB.

## Livrable et évaluation

Remettre vos trois fichiers modifiés, le résultat de `npm.cmd test` et un fichier `REPONSES.md` contenant :

1. Le parcours de `POST /rdv`, du JSON reçu à la réponse.
2. La différence entre une donnée invalide (400), un conflit (409) et une panne (500).
3. Un exemple où `await` permet une autre requête, puis la limite de la file locale.
4. Le module à remplacer pour brancher une base de données.

Barème sur 20 : route et montage **4**, erreurs **6**, validation **5**, explication `await` et concurrence **3**, preuve de recette et réponses **2**. Un 500 doit garder un message public générique. Une requête invalide ne doit rien enregistrer.

## Dépannage

- `Cannot find package` : vérifier que le terminal est dans le dossier contenant `package-lock.json`, puis refaire `npm.cmd ci`.
- Requête qui attend : vérifier `next()` et une seule réponse par chemin d'exécution.
- `/rdv/rdv` : le préfixe est déjà monté dans `app.mjs`.
- `501 A_COMPLETER` : terminer l'atelier 1.
- `500` au lieu de `400` ou `409` : terminer l'atelier 2.
- Test « champ non prévu » en échec : vérifier `.strict()` et l'appel du middleware avant la réservation.

## Références

[Routage Express](https://expressjs.com/en/guide/routing.html), [middlewares](https://expressjs.com/en/guide/using-middleware.html), [erreurs Express 5](https://expressjs.com/en/guide/error-handling.html), [Zod](https://zod.dev/basics), [fichiers Node.js 24](https://nodejs.org/docs/latest-v24.x/api/fs.html).
