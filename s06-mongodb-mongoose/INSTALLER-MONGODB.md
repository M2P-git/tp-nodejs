# Installer MongoDB pour la séance 6

À la séance 6, les rendez-vous quittent le fichier `rdv.json` pour une **base de
données** : MongoDB. Il vous faut deux choses :

| Outil | Rôle |
|---|---|
| **MongoDB Community Server** | le serveur de base de données ; il tourne en tâche de fond et écoute sur le port **27017** |
| **MongoDB Compass** | l'application pour regarder les données et taper des requêtes (elle contient un terminal MongoDB, `mongosh`) |

Comptez 20 à 30 minutes : le téléchargement est volumineux. Faites-le
**chez vous, avant la séance** : le réseau de la salle ne suffira pas si tout le monde
télécharge en même temps.

Choisissez **un seul** des trois chemins. Le chemin A convient à la plupart des PC ;
le chemin C est une solution de secours, si rien ne s'installe sur votre PC.

---

## Chemin A : l'installateur Windows (recommandé)

1. Ouvrez la page de téléchargement officielle :
   <https://www.mongodb.com/try/download/community>
2. Choisissez :
   - **Version** : `8.0.x` (la version utilisée dans le cours) ;
   - **Platform** : `Windows x64` ;
   - **Package** : `msi`.

   Puis **Download**. Aucun compte n'est nécessaire.
3. Lancez le fichier `.msi` téléchargé :
   - type d'installation : **Complete** ;
   - écran **Service Configuration** : laissez cochée l'option qui installe MongoDB
     **comme un service** Windows (il démarrera tout seul avec le PC), et les valeurs
     proposées ;
   - laissez cochée la case **Install MongoDB Compass**.
4. Attendez la fin (l'installation de Compass peut prendre quelques minutes de plus).

## Chemin B : Docker (si Docker Desktop est déjà installé)

Docker Desktop doit être lancé (« Engine running »). Dans PowerShell :

```powershell
docker run -d --name rdv-mongo -p 127.0.0.1:27017:27017 -v rdv-mongo:/data/db mongo:8.0
```

- `-p 127.0.0.1:27017:27017` : le port n'est ouvert **que sur votre PC** (ce MongoDB
  n'a pas de mot de passe, il ne doit pas être joignable depuis le réseau) ;
- `-v rdv-mongo:/data/db` : les données sont gardées dans un volume, même si le
  conteneur est supprimé.

Les jours suivants, pour le redémarrer : `docker start rdv-mongo`.

Installez ensuite **Compass** seul, depuis <https://www.mongodb.com/try/download/compass>.

## Chemin C : MongoDB Atlas, dans le cloud (secours)

Atlas est le service en ligne de MongoDB : le serveur tourne chez MongoDB, pas sur votre
PC. L'offre **M0** est gratuite (512 Mo, largement assez). Il faut un compte et une
connexion à Internet pendant toute la séance.

1. Créez un compte sur <https://www.mongodb.com/cloud/atlas/register>.
2. Créez un cluster **M0** (gratuit), avec le fournisseur proposé et une région en
   Europe. La création prend quelques minutes.
3. Créez un **utilisateur de la base** : un nom (par exemple `etudiant`) et un mot de
   passe fait **uniquement de lettres et de chiffres** (un `@`, un `:` ou un `/`
   casserait l'adresse de connexion). Notez-le.
4. Autorisez votre adresse IP : bouton **Add Current IP Address**. Ailleurs (à l'école,
   chez un ami), votre adresse change : ajoutez-la de nouveau.
5. Bouton **Connect**, puis **Compass** : copiez l'adresse proposée, de la forme

   ```text
   mongodb+srv://etudiant:<db_password>@cluster0.abcde.mongodb.net/
   ```

   Remplacez `<db_password>` par votre mot de passe (sans les chevrons) et ajoutez le
   nom de la base, `rdv_hub`, après le dernier `/` :

   ```text
   mongodb+srv://etudiant:MotDePasse123@cluster0.abcde.mongodb.net/rdv_hub
   ```

6. Installez **Compass** (lien du chemin B). Si l'installation est refusée sur votre PC,
   la même page propose une version **Zip** : décompressez-la et lancez
   `MongoDBCompass.exe`, sans installation.

Avec Atlas, vous utiliserez **cette adresse** partout où le cours écrit
`mongodb://localhost:27017` : dans Compass, et dans le fichier `.env` du projet (étape 1
de la séance) :

```text
MONGO_URL=mongodb+srv://etudiant:MotDePasse123@cluster0.abcde.mongodb.net/rdv_hub
```

Cette adresse contient votre mot de passe : c'est un **secret**. Le fichier `.env` est
dans `.gitignore`, il n'est jamais publié ; ne collez jamais l'adresse dans un dépôt,
un message ou une capture d'écran partagée.

---

## Le test (les trois chemins)

1. Ouvrez **MongoDB Compass**.
2. Créez une connexion (**Add new connection**) avec l'adresse proposée par défaut
   (chemin C : votre adresse Atlas) :

   ```text
   mongodb://localhost:27017
   ```

   puis **Connect** (ou **Save & Connect**).
3. Ouvrez le **shell** intégré : survolez la connexion dans la colonne de gauche et
   cliquez sur le bouton `>_` (*Open MongoDB shell*).
4. Tapez :

   ```js
   db.version()
   ```

   Compass doit répondre par un numéro de version (`8.0.x` pour les chemins A et B).
   **C'est gagné** : vous êtes prêts pour la séance 6.

Avec le chemin B, le même test fonctionne aussi sans Compass :

```powershell
docker exec -it rdv-mongo mongosh --eval "db.version()"
```

## Ça ne marche pas ?

| Message | Cause probable | Que faire |
|---|---|---|
| `connect ECONNREFUSED 127.0.0.1:27017` | le serveur MongoDB ne tourne pas | chemin A : dans le menu Démarrer, ouvrez **Services**, trouvez **MongoDB Server (MongoDB)** et cliquez sur **Démarrer** ; chemin B : `docker start rdv-mongo` |
| `port is already allocated` (Docker) | un autre MongoDB occupe déjà le port 27017 | vous avez sans doute deux installations : gardez-en une seule |
| `bad auth : Authentication failed` (Atlas) | mauvais nom d'utilisateur ou mauvais mot de passe dans l'adresse | vérifiez l'utilisateur de la base (étape 3 du chemin C) ; les chevrons `< >` ne doivent pas rester |
| la connexion à Atlas échoue après quelques secondes | votre adresse IP n'est pas autorisée, ou le réseau bloque le port 27017 | ajoutez votre adresse IP (étape 4) ; à l'école, essayez le partage de connexion de votre téléphone |
| Compass ne s'installe pas | installation bloquée par l'antivirus ou les droits | prenez la version **Zip** de Compass (chemin C, point 6) |

**Node.js dans le conteneur `tp-nodejs`** (chemin B du README du dépôt) : dans ce
conteneur, `localhost` désigne le conteneur lui-même, pas votre PC. Dans le fichier
`.env` du projet, écrivez :

```text
MONGO_URL=mongodb://host.docker.internal:27017/rdv_hub
```

Si rien ne marche, **notez le message d'erreur exact** (ou faites une capture d'écran) :
on le réglera en début de séance 6.
