# Séance 6 : MongoDB, ses requêtes et Mongoose

À la fin de la séance 5, l'API RDV-Hub (`C:\rdv-hub`) est rangée en couches, mais elle
garde ses rendez-vous dans un fichier, `rdv.json`. Aujourd'hui, ils passent dans une
**base de données** : MongoDB.

- **Première heure** : MongoDB seul, dans Compass. On importe 40 rendez-vous et on les
  interroge (chercher, filtrer, trier, modifier, supprimer).
- **Ensuite** : le projet se connecte à MongoDB avec **Mongoose**. Seul le **modèle**
  change ; les routes, les contrôleurs et le service restent ceux de la séance 5.

Comme à la séance 5, vous écrivez le code vous-mêmes, une étape à la fois, et la
recette (`npm.cmd run recette`, `8/8 OK`) valide chaque étape avant le commit.

| Dossier | Contenu |
|---|---|
| `fournis/` | à copier dans `C:\rdv-hub` : `donnees/rdv.json` (40 rendez-vous), `outils/charger.js`, `outils/course.js`, deux requêtes de test |
| `reprise/etape-N/` | le projet complet à la fin de l'étape N (0 à 4), pour rattraper un retard |
| `INSTALLER-MONGODB.md` | installer MongoDB et Compass (à faire **avant** la séance) |

Prérequis : MongoDB 8.0 et Compass installés ([`INSTALLER-MONGODB.md`](INSTALLER-MONGODB.md)),
votre projet `C:\rdv-hub` de la séance 5.

---

## 0. Récupérer la séance

**Vous avez cloné le dépôt avec Git.** Dans PowerShell, **dans le dossier `tp-nodejs`** :

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\mettre-a-jour.ps1
```

Le script télécharge la nouvelle version. Si vous aviez modifié des fichiers du dépôt, il
les sauvegarde d'abord sur une branche `sauvegarde/AAAAMMJJ-HHMMSS` : rien n'est perdu.

**Sans Git** : l'archive `tp-s06-depart.zip` (lien dans le cours en ligne) contient le
même dossier `s06-mongodb-mongoose`.

Vérification : `dir s06-mongodb-mongoose` montre `fournis`, `reprise`, `README.md` et
`INSTALLER-MONGODB.md`.

## 1. Vérifier MongoDB

Ouvrez **Compass**, connectez-vous à `mongodb://localhost:27017`, ouvrez le shell
(le bouton `>_` à droite de `localhost:27017`) et tapez :

```js
db.version()
```

Réponse attendue : un numéro qui commence par `8.0`. Sinon, voir la fin de
[`INSTALLER-MONGODB.md`](INSTALLER-MONGODB.md) (et, en dernier recours, le chemin C :
MongoDB Atlas, dans le cloud).

## 2. Ajouter les fichiers fournis au projet

Depuis le dossier `tp-nodejs` :

```powershell
Copy-Item -Recurse -Force .\s06-mongodb-mongoose\fournis\* C:\rdv-hub\
cd C:\rdv-hub
git add .
git commit -m "Séance 6 : fichiers fournis"
```

| Fichier | Rôle |
|---|---|
| `donnees/rdv.json` | 40 rendez-vous, du 14 au 19 décembre 2026, à importer dans MongoDB |
| `outils/charger.js` | remet ces 40 rendez-vous dans la base (`npm.cmd run charger`, à partir de l'étape 1) |
| `outils/course.js` | deux réservations du même créneau au même instant (`npm.cmd run course`) |
| `requetes/invalide.json` | une date `demain` et une heure `10h` |
| `requetes/injection.json` | une date qui n'est pas du texte : `{"$gt":""}` |

**Vous n'avez pas de `C:\rdv-hub`** (absent à la séance 5, projet perdu) : partez du
point de reprise 0, qui contient déjà les fichiers fournis.

```powershell
Copy-Item -Recurse .\s06-mongodb-mongoose\reprise\etape-0 C:\rdv-hub
cd C:\rdv-hub
npm.cmd ci
Copy-Item .env.exemple .env
git init
git add .
git commit -m "Étape 0 : le projet de la séance 5"
```

## 3. Première heure : MongoDB dans Compass

### Importer les 40 rendez-vous

1. Dans la colonne de gauche, survolez `localhost:27017` et cliquez sur le **+**
   (*Create database*). Base : `rdv_hub` ; collection : `rdv`. **Create Database**.
2. Cliquez sur la collection `rdv`, puis **Add data**, **Import JSON or CSV file**.
   Choisissez `C:\rdv-hub\donnees\rdv.json`, puis **Import**.
3. Compass affiche `40 documents imported`. Chaque document a un `_id` de la forme
   `ObjectId('6b0e...')`.

Les fiches de l'onglet **Documents** se filtrent dans la barre du haut : tapez
`{ prestation: 'coupe' }` puis **Find** (12 documents).

### Les requêtes, dans le shell

Ouvrez le shell (`>_`) et placez-vous dans la base :

```js
use rdv_hub
```

Puis, une ligne à la fois (les résultats sont commentés dans le cours) :

```js
db.rdv.countDocuments()
db.rdv.findOne()
db.rdv.find({ client: 'Lina' })
db.rdv.countDocuments({ prestation: 'coupe' })
db.rdv.find({ date: '2026-12-14' }, { client: 1, heure: 1, _id: 0 })
db.rdv.countDocuments({ prix: { $gte: 25 } })
db.rdv.find({ date: '2026-12-19', heure: { $lt: '11:00' } }, { client: 1, _id: 0 })
db.rdv.countDocuments({ prestation: { $in: ['barbe', 'soin'] } })
db.rdv.find({ client: { $regex: /^A/ } }, { client: 1, date: 1, _id: 0 })
const p = { client: 1, date: 1, heure: 1, _id: 0 }
db.rdv.find({}, p).sort({ date: 1, heure: 1 }).limit(3)
db.rdv.find({}, p).sort({ date: 1, heure: 1 }).skip(3).limit(3)
db.rdv.updateOne({ client: 'Karim' }, { $set: { heure: '14:30' } })
db.rdv.deleteOne({ client: 'Paul' })
```

| Opérateur | Sens | Exemple |
|---|---|---|
| `$gte`, `$gt` | supérieur ou égal, supérieur | `{ prix: { $gte: 25 } }` |
| `$lte`, `$lt` | inférieur ou égal, inférieur | `{ heure: { $lt: '11:00' } }` |
| `$ne` | différent de | `{ statut: { $ne: 'annule' } }` |
| `$in` | l'une des valeurs | `{ prestation: { $in: ['barbe', 'soin'] } }` |
| `$regex` | correspond au motif | `{ client: { $regex: /^A/ } }` |
| `$set` | (modification) remplace ces champs | `{ $set: { heure: '14:30' } }` |

### À vous (seul, 10 minutes)

1. Combien y a-t-il de rendez-vous `soin` ?
2. Les rendez-vous annulés : le client et la date seulement.
3. Le 16 décembre, les rendez-vous à moins de 20 €.
4. Les trois rendez-vous les plus chers (à prix égal : par date, puis par heure).
5. Tous les rendez-vous de Hugo.
6. Théo annule : passez son rendez-vous au statut `annule`.

Les modifications de cette heure restent dans la base. À l'étape 1,
`npm.cmd run charger` remettra les 40 rendez-vous de départ.

## 4. Le rituel de chaque étape

1. **Regarder** : le code de l'étape est projeté et expliqué. On ne tape rien.
2. **Écrire** : vous tapez ce code dans `C:\rdv-hub`, à la main.
3. **Tester** : deux terminaux PowerShell ouverts dans `C:\rdv-hub`.
4. **Valider** : un commit, puis on avance.

**Terminal 1** : le serveur (`npm.cmd run dev`). **Terminal 2** : la recette
(`npm.cmd run recette`, attendu `8/8 OK`) et les autres commandes. Quand
`package.json` ou `.env` change, arrêtez le serveur (**Ctrl + C**) et relancez-le.

## 5. Les étapes

| Étape | Vous créez ou modifiez | Message du commit |
|---|---|---|
| 1 | `npm.cmd install mongoose` ; `package.json` (scripts `charger` et `course`) ; `.env.exemple` et `.env` (`MONGO_URL`) ; `src/config.js` ; `src/db.js` ; `src/server.js` | `Étape 1 : connexion à MongoDB` |
| 2 | `src/models/rdv.model.js` (le schéma et le modèle Mongoose), puis le ménage : `src/config.js`, `.env.exemple`, `.env`, `rdv.json` supprimé | `Étape 2 : le modèle Mongoose` |
| 3 | `src/models/rdv.model.js` (l'index unique) ; `src/middlewares/erreurs.js` (les erreurs de MongoDB) | `Étape 3 : index unique et erreurs` |
| 4 | `src/models/rdv.model.js` (`lister`) ; `src/controllers/rdv.controller.js` ; `src/services/rdv.service.js` (filtres, pages, champs texte) | `Étape 4 : filtres, pages et injection` |

Ce que vous devez obtenir :

| Étape | Commande (terminal 2) | Attendu |
|---|---|---|
| 1 | `npm.cmd run dev` (terminal 1) | `MongoDB connecté : base rdv_hub`, puis `Serveur prêt` |
| 1 | `npm.cmd run charger` | `40 documents chargés` |
| 1 | MongoDB arrêté (ou une faute dans `MONGO_URL`), puis `npm.cmd run dev` | `MongoDB injoignable : ...` : le serveur ne démarre pas |
| 2 | `git diff --stat` (avant le ménage) | `1 file changed` : seul le modèle a changé |
| 2 | `(curl.exe -s http://localhost:3000/api/rdv \| ConvertFrom-Json).Count` | `40` |
| 2 | `npm.cmd run course` | deux fois `201` : **bug**, deux rendez-vous sur le même créneau |
| 3 | `npm.cmd run course` | `201` puis `409` |
| 3 | `curl.exe -i http://localhost:3000/api/rdv/abc` | `400`, `Identifiant invalide : abc` |
| 4 | `(curl.exe -s "http://localhost:3000/api/rdv?prestation=coupe" \| ConvertFrom-Json).Count` | `12` |
| 4 | `curl.exe "http://localhost:3000/api/rdv?page=0"` | `{"erreur":"Page invalide : 0"}` |

Et à chaque étape : `npm.cmd run recette` affiche `8/8 OK`. La recette crée un
rendez-vous de test puis le supprime : la base revient à son état.

## 6. Rattraper une étape : les points de reprise

`reprise/etape-N` contient le projet tel qu'il doit être **à la fin** de l'étape N.
Arrêtez le serveur (Ctrl + C), puis, depuis le dossier `tp-nodejs` (exemple : fin de
l'étape 2) :

```powershell
Remove-Item -Recurse -Force C:\rdv-hub\src, C:\rdv-hub\rdv.json -ErrorAction SilentlyContinue
Copy-Item -Recurse -Force .\s06-mongodb-mongoose\reprise\etape-2\* C:\rdv-hub\
cd C:\rdv-hub
npm.cmd ci
git add .
git commit -m "Étape 2 (reprise)"
```

La première commande efface votre dossier `src` et `rdv.json` ; la deuxième recopie le
projet de l'étape choisie. `npm.cmd ci` installe Mongoose (à partir de l'étape 1).
Votre `.env` n'est pas touché : vérifiez qu'il contient la ligne `MONGO_URL` (comparez
avec `.env.exemple`). Relancez le serveur, puis `npm.cmd run charger` et la recette.

## 7. Tester à la main

Le serveur tourne (terminal 1). Les corps JSON sont dans `requetes/` :

```powershell
curl.exe http://localhost:3000/api/rdv/6b0e7ef8a1b2c3d400000002
curl.exe -i -X POST http://localhost:3000/api/rdv -H "content-type: application/json" -d "@requetes/nora.json"
curl.exe -i -X POST http://localhost:3000/api/rdv -H "content-type: application/json" -d "@requetes/doublon.json"
curl.exe -i -X POST http://localhost:3000/api/rdv -H "content-type: application/json" -d "@requetes/invalide.json"
curl.exe -i -X POST http://localhost:3000/api/rdv -H "content-type: application/json" -d "@requetes/injection.json"
curl.exe -i http://localhost:3000/api/rdv/abc
curl.exe "http://localhost:3000/api/rdv?prixMax=15&page=2"
```

| Requête | Réponse attendue à la fin de la séance |
|---|---|
| `GET /api/rdv/6b0e7ef8a1b2c3d400000002` | 200, le rendez-vous de Lina |
| `nora.json` | 201 et le rendez-vous créé, avec son `id` (24 caractères) |
| `doublon.json` | 409, `Le créneau du 2026-12-18 à 10:30 est pris` |
| `invalide.json` | 400, `Champs invalides : date, heure` |
| `injection.json` | 400, `client, date, heure et prestation sont obligatoires (texte)` |
| `GET /api/rdv/abc` | 400, `Identifiant invalide : abc` |
| `?prestation=coupe`, `?prixMax=15`, `?page=2` | les rendez-vous filtrés, 10 par page |
| `?prestation=massage`, `?prixMax=abc`, `?page=0` | 400 et un message clair |

Pour retrouver les 40 rendez-vous de départ : `npm.cmd run charger`.

## 8. Pour aller plus loin

Le chiffre d'affaires par prestation (rendez-vous confirmés), dans le shell de Compass :

```js
db.rdv.aggregate([{ $match: { statut: 'confirme' } }, { $group: { _id: '$prestation', ca: { $sum: '$prix' } } }, { $sort: { ca: -1 } }])
```

Ajoutez ensuite une route `GET /api/rdv/stats` qui renvoie ce résultat : une fonction
`chiffreAffaires()` dans le modèle (`Rdv.aggregate([...])`), une dans le service, une
dans le contrôleur, une ligne dans les routes. Placez cette ligne **avant**
`router.get('/:id', ...)` : que répond l'API si vous la placez après, et pourquoi ?
