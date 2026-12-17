@echo off
rem Demarre les notebooks (Node.js 24 + Jupyter) et MongoDB dans Docker, puis ouvre le notebook 1.
rem   lancer.bat         demarrer
rem   lancer.bat stop    arreter (les donnees de MongoDB sont gardees)
cd /d "%~dp0"
if /i "%1"=="stop" (
  docker compose -f docker\compose.yaml down
  exit /b
)
docker info >nul 2>&1 || (
  echo Docker ne repond pas : demarrez Docker Desktop, puis relancez lancer.bat.
  exit /b 1
)
echo La premiere fois, Docker telecharge et construit les machines : comptez 5 a 10 minutes.
docker compose -f docker\compose.yaml up -d --build || (
  echo.
  echo Echec du demarrage. Si le message parle d'un port deja utilise ^(8890 ou 27018^),
  echo arretez le programme qui l'occupe, ou une autre copie des notebooks : lancer.bat stop
  exit /b 1
)
echo Jupyter demarre sur http://127.0.0.1:8890 ...
timeout /t 4 /nobreak >nul
start "" "http://127.0.0.1:8890/lab/tree/notebooks/01_express.ipynb"
