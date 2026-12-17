# Séance 7 : Express et MongoDB en notebooks

Deux notebooks Jupyter, en JavaScript, à exécuter cellule par cellule :

| Notebook | Contenu | Durée |
|:--|:--|:--|
| [`notebooks/01_express.ipynb`](notebooks/01_express.ipynb) | Express : routes, `req.params`, `req.query`, `req.body`, codes de réponse, middlewares, erreurs, routeur, `process.env`, atelier « prendre un rendez-vous » | 75 min |
| [`notebooks/02_mongodb_mongoose.ipynb`](notebooks/02_mongodb_mongoose.ipynb) | MongoDB et Mongoose : connexion, schéma et modèle, créer, lire, modifier, supprimer, filtres, tri, pagination, index unique, l'API RDV-Hub branchée sur MongoDB | 95 min |

Chaque cellule de code s'exécute dans **Node.js 24**. Toutes les cellules d'un notebook partagent le même
programme, qui reste ouvert : un serveur Express lancé dans une cellule répond aux requêtes envoyées par
les cellules suivantes.

## Démarrer

1. Installez **Docker Desktop** et démarrez-le (voir le README à la racine du dépôt, chemin B).
2. Dans ce dossier, lancez **`lancer.bat`** (Windows, double-clic) ou **`./lancer.sh`** (macOS, Linux).
3. Jupyter s'ouvre dans le navigateur sur le notebook 1 : <http://127.0.0.1:8890>.

La première fois, Docker télécharge et construit deux machines (comptez 5 à 10 minutes et environ 1 Go) :

* **jupyter** : Node.js 24, JupyterLab, le noyau JavaScript (tslab), Express et Mongoose déjà installés ;
* **mongo** : MongoDB 8.0. Ses données sont gardées d'une séance à l'autre.

Rien d'autre à installer : ni MongoDB, ni `npm install`. Pour arrêter : `lancer.bat stop` (ou
`./lancer.sh stop`).

## Comment travailler

* **Maj + Entrée** exécute la cellule et passe à la suivante. Exécutez les cellules **dans l'ordre**.
* ✏️ annonce un exercice : écrivez votre réponse dans la cellule, puis exécutez-la.
* ⚠️ annonce une cellule qui doit échouer : elle montre une erreur que l'on veut voir.
* En cas de doute : menu **Kernel → Restart Kernel and Clear Outputs of All Cells**, puis reprenez au
  début du notebook.
* Vos modifications sont enregistrées dans ce dossier (**Ctrl + S**).

## Regarder la base avec MongoDB Compass (facultatif)

Nouvelle connexion : `mongodb://localhost:27018`, puis la base `rdv_hub` et la collection `rdv`.
(Le port 27018 évite le conflit avec un MongoDB déjà installé sur votre ordinateur, qui utilise 27017.)

## Problèmes fréquents

| Symptôme | Solution |
|:--|:--|
| « Docker ne répond pas » | Démarrez Docker Desktop et attendez qu'il indique *Engine running*. |
| « port is already allocated » (8890 ou 27018) | Une autre copie des notebooks tourne : `lancer.bat stop` dans l'autre dossier. |
| Une cellule ne répond plus (`[*]` reste affiché) | Menu **Kernel → Interrupt Kernel**, puis réexécutez. |
| `EADDRINUSE` ou un serveur qui ne répond plus | Réexécutez la cellule de la boîte à outils, puis celle de l'application. |
| `MongooseServerSelectionError` | La machine `mongo` n'est pas démarrée : relancez `lancer.bat`. |

## Organisation

```
notebooks/   les deux notebooks
donnees/     rdv.json : les 40 rendez-vous chargés dans MongoDB (notebook 2)
docker/      les deux machines : Jupyter + Node.js 24, et MongoDB 8.0
lancer.bat   démarre tout (Windows) ; lancer.sh : la même chose sous macOS et Linux
```
