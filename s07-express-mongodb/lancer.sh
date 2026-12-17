#!/bin/sh
# Démarre les notebooks (Node.js 24 + Jupyter) et MongoDB dans Docker, puis ouvre le notebook 1.
#   ./lancer.sh         démarrer
#   ./lancer.sh stop    arrêter (les données de MongoDB sont gardées)
cd "$(dirname "$0")" || exit 1
if [ "$1" = "stop" ]; then
  docker compose -f docker/compose.yaml down
  exit
fi
if ! docker info >/dev/null 2>&1; then
  echo "Docker ne répond pas : démarrez Docker Desktop, puis relancez ./lancer.sh."
  exit 1
fi
echo "La première fois, Docker télécharge et construit les machines : comptez 5 à 10 minutes."
docker compose -f docker/compose.yaml up -d --build || {
  echo "Échec du démarrage. Si le message parle d'un port déjà utilisé (8890 ou 27018),"
  echo "arrêtez le programme qui l'occupe, ou une autre copie des notebooks : ./lancer.sh stop"
  exit 1
}
URL="http://127.0.0.1:8890/lab/tree/notebooks/01_express.ipynb"
echo "Jupyter démarre sur $URL"
sleep 4
if command -v open >/dev/null 2>&1; then open "$URL"; elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL"; fi
