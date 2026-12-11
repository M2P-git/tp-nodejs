# Séance 5 : du fichier unique au vrai projet Node.js

L'API du salon RDV-Hub tient dans **un seul fichier**, `rdv-hub/serveur.js` (112 lignes).
Elle fonctionne, mais elle mélange tout : HTTP, règles du salon, lecture du fichier,
messages d'erreur. Pendant la séance, vous la rangez **comme un vrai projet Node.js**, en
dossiers et en couches, **sans changer son comportement**.

Vous écrivez le code vous-mêmes, une étape à la fois. Après chaque étape, une **recette**
vérifie que l'API répond toujours pareil, puis vous faites un commit.

| Dossier | Contenu |
|---|---|
| `rdv-hub/` | le projet de départ : `serveur.js`, `rdv.json` (6 rendez-vous), `recette.js`, `requetes/` |
| `reprise/etape-N/` | le projet complet à la fin de l'étape N (2 à 7), pour rattraper un retard |
| `INSTALLER-MONGODB.md` | à faire **avant la séance 6** |

Prérequis : Node.js 24, Git, VS Code (voir le README à la racine du dépôt).

---

## 0. Repartir de zéro (si vous aviez l'ancien dossier `s05-architecture-api`)

Le dossier `s05-architecture-api` est retiré du dépôt, remplacé par `s05-structurer-projet`.

**Vous avez cloné le dépôt avec Git.** Dans PowerShell, **dans le dossier `tp-nodejs`** :

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\mettre-a-jour.ps1
Remove-Item -Recurse -Force .\s05-architecture-api
```

Le script télécharge la nouvelle version. Si vous aviez modifié des fichiers, il les
sauvegarde d'abord sur une branche `sauvegarde/AAAAMMJJ-HHMMSS` : rien n'est perdu.
La seconde commande supprime ce qui restait de l'ancien dossier (son `node_modules`, que
Git ignore).

**Vous aviez téléchargé un ZIP, ou vous voulez une copie neuve.** Depuis le dossier **qui
contient** `tp-nodejs` (attention : `Remove-Item -Recurse -Force` efface sans corbeille) :

```powershell
Remove-Item -Recurse -Force .\tp-nodejs
git clone https://github.com/M2P-git/tp-nodejs.git
```

**Sans Git** : l'archive `tp-s05-depart.zip` (lien dans le cours en ligne) contient le même
dossier `s05-structurer-projet`.

Vérification : `dir s05-structurer-projet` montre `rdv-hub`, `reprise` et `README.md`.

## 1. Installer votre projet dans `C:\rdv-hub`

On travaille sur une **copie**, qui devient votre projet. Depuis le dossier `tp-nodejs` :

```powershell
Copy-Item -Recurse .\s05-structurer-projet\rdv-hub C:\rdv-hub
cd C:\rdv-hub
npm.cmd ci
git init
git add .
git commit -m "Étape 0 : le fichier unique"
```

`npm.cmd ci` installe Express dans la version exacte de `package-lock.json`.
Si Git demande votre identité :

```powershell
git config --global user.name "Prénom Nom"
git config --global user.email "vous@exemple.com"
```

## 2. Le rituel de chaque étape

1. **Regarder** : le code de l'étape est projeté et expliqué. On ne tape rien.
2. **Écrire** : vous tapez ce code dans `C:\rdv-hub`, à la main.
3. **Tester** : deux terminaux PowerShell ouverts dans `C:\rdv-hub`.
4. **Valider** : un commit, puis on avance.

**Terminal 1** : le serveur, qui reste allumé (`--watch` le relance à chaque
enregistrement).

```powershell
npm.cmd run dev
```

**Terminal 2** : la recette, après chaque étape.

```powershell
npm.cmd run recette
```

La recette envoie huit requêtes à l'API et compare les codes HTTP reçus aux codes
attendus. Elle doit afficher **`8/8 OK`**. Elle crée un rendez-vous de test puis le
supprime : `rdv.json` revient à son état initial.

Une ligne `KO` ? L'erreur est dans ce que vous venez d'écrire. Regardez aussi le
terminal 1 : une erreur de syntaxe y est affichée, avec le fichier et la ligne.

Quand `package.json` change (étapes 2 et 3), arrêtez le serveur (**Ctrl + C**) et
relancez `npm.cmd run dev`.

## 3. Les étapes

| Étape | Vous créez ou modifiez | Message du commit |
|---|---|---|
| 1 | rien : on lit `serveur.js` et on relève ses défauts | |
| 2 | `src/app.js` (l'application), `src/server.js` (le démarrage) | `Étape 2 : src/app.js et src/server.js` |
| 3 | `.env.exemple`, `.env`, `src/config.js` | `Étape 3 : la configuration dans .env` |
| 4 | `src/models/rdv.model.js` (les données) | `Étape 4 : le modèle` |
| 5 | `src/utils/erreur-http.js`, `src/services/rdv.service.js` (les règles) | `Étape 5 : le service` |
| 6 | `src/middlewares/journal.js`, `src/middlewares/erreurs.js` | `Étape 6 : les middlewares` |
| 7 | `src/routes/rdv.routes.js`, `src/controllers/rdv.controller.js` | `Étape 7 : routeur et contrôleur` |

Pour valider une étape :

```powershell
git add .
git commit -m "Étape 4 : le modèle"
```

À l'étape 3, `.env` ne doit **pas** apparaître dans la sortie du commit (il est dans
`.gitignore`) ; `.env.exemple`, lui, est enregistré.

## 4. Rattraper une étape : les points de reprise

Le dossier `reprise/etape-N` contient le projet tel qu'il doit être **à la fin** de
l'étape N. Pour vous remettre à niveau à la fin de l'étape 4, par exemple, depuis le
dossier `tp-nodejs` :

```powershell
Remove-Item -Recurse -Force C:\rdv-hub\src, C:\rdv-hub\serveur.js -ErrorAction SilentlyContinue
Copy-Item -Recurse -Force .\s05-structurer-projet\reprise\etape-4\* C:\rdv-hub\
cd C:\rdv-hub
git add .
git commit -m "Étape 4 (reprise)"
```

La première commande efface votre dossier `src` et l'ancien `serveur.js` (pour ne pas
garder de fichiers d'une autre étape) ; la seconde recopie le projet de l'étape choisie.
Votre `.env` et votre `node_modules` ne sont pas touchés. Les dépendances ne changent pas
d'une étape à l'autre : pas besoin de relancer `npm.cmd ci`. Relancez le serveur
(Ctrl + C, `npm.cmd run dev`), puis la recette.

## 5. Tester à la main

Le serveur doit tourner (terminal 1). Les corps JSON sont dans `requetes/` :

```powershell
curl.exe http://localhost:3000/api/rdv
curl.exe -i http://localhost:3000/api/rdv/a1f3c9e2
curl.exe -i -X POST http://localhost:3000/api/rdv -H "content-type: application/json" -d "@requetes/nora.json"
curl.exe -i -X POST http://localhost:3000/api/rdv -H "content-type: application/json" -d "@requetes/doublon.json"
curl.exe -i -X POST http://localhost:3000/api/rdv -H "content-type: application/json" -d "@requetes/ferme.json"
curl.exe -i -X POST http://localhost:3000/api/rdv -H "content-type: application/json" -d "@requetes/casse.json"
curl.exe -i http://localhost:3000/api/inconnue
```

| Fichier | Contenu | Réponse attendue à la fin de la séance |
|---|---|---|
| `nora.json` | une demande valide | 201 et le rendez-vous créé, avec son `id` et son `prix` |
| `doublon.json` | le créneau de Lina (18 décembre, 10:30) | 409, `{"erreur":"Le créneau du 2026-12-18 à 10:30 est pris"}` |
| `incomplet.json` | une demande avec seulement le client | 400 |
| `ferme.json` | une demande à 20:00 | 400, `{"erreur":"Le salon est fermé à 20:00"}` |
| `modif.json` | Nora passe à 16:30, pour `PUT /api/rdv/<id>` (l'`id` reçu avec `nora.json`) | 200 |
| `casse.json` | un JSON incomplet | 400, `{"erreur":"Unexpected end of JSON input"}` |

Ces requêtes modifient `rdv.json`. Pour retrouver les six rendez-vous de départ :

```powershell
git restore rdv.json
```

## 6. Atelier (seul, 20 minutes) : annuler un rendez-vous

Ajoutez la route **`PATCH /api/rdv/:id/annuler`** : le rendez-vous n'est pas supprimé, il
passe au statut `'annule'`, et son créneau redevient libre. Une couche à la fois :

| Couche | À faire |
|---|---|
| modèle | rien : `modifier` existe déjà |
| service | `annulerRdv(id)` : 404 si inconnu, sinon `modifier(id, { statut: 'annule' })` |
| contrôleur | `annuler(req, res)` : répondre avec le rendez-vous modifié |
| routes | une ligne, avec `router.patch` |

Le test : le créneau de Lina (10:30) se libère pour Sami.

```powershell
curl.exe -X POST http://localhost:3000/api/rdv -H "content-type: application/json" -d "@requetes/doublon.json"
curl.exe -X PATCH http://localhost:3000/api/rdv/b7d2e410/annuler
curl.exe -X POST http://localhost:3000/api/rdv -H "content-type: application/json" -d "@requetes/doublon.json"
```

Attendu : 409 (créneau pris), puis le rendez-vous de Lina avec `"statut":"annule"`, puis
201 (Sami obtient le créneau). Un identifiant inconnu (`zzz`) doit donner 404 en JSON.
Ensuite : `git restore rdv.json`, la recette (8/8 OK), et
`git commit -m "Atelier : annuler un rendez-vous"`.

Pour aller plus loin : refuser d'annuler un rendez-vous **déjà** annulé (409,
`Rendez-vous déjà annulé`). Dans quelle couche ?

## 7. Avant la séance 6

Votre projet `C:\rdv-hub` est le point de départ de la séance 6 (MongoDB). En cas de
souci, `reprise/etape-7` vous remet à niveau.

**Installez MongoDB et Compass avant la séance** avec le guide
[`INSTALLER-MONGODB.md`](INSTALLER-MONGODB.md) : le téléchargement et l'installation
prennent du temps.
