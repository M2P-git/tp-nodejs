# La machine des notebooks : Node.js 24 + JupyterLab + noyau JavaScript (tslab).
#   - node:24 : le même Node.js que le cours ;
#   - JupyterLab dans un environnement Python à part (/opt/jupyter) ;
#   - tslab (https://github.com/yunabe/tslab) : une cellule = du JavaScript exécuté par Node.js,
#     dans un seul processus qui reste ouvert (un serveur lancé dans une cellule continue de tourner) ;
#   - express et mongoose installés dans /opt/modules : les notebooks les importent sans npm install.
FROM node:24-bookworm-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 python3-venv curl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/jupyter \
 && /opt/jupyter/bin/pip install --no-cache-dir "jupyterlab==4.*" nbclient nbformat
ENV PATH=/opt/jupyter/bin:$PATH

WORKDIR /opt/modules
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund \
 && npx tslab install --python=python3 --sys-prefix \
 && jupyter kernelspec remove -y tslab python3
# Node.js (et la vérification de tslab) cherchent les modules en remontant jusqu'à /node_modules :
# depuis n'importe quel dossier, import express from 'express' trouve /opt/modules/node_modules.
RUN ln -s /opt/modules/node_modules /node_modules
# tslab vérifie les types même en JavaScript : corriger-tslab.js ne garde que les erreurs de syntaxe.
COPY corriger-tslab.js ./
RUN node corriger-tslab.js
ENV PATH=/opt/modules/node_modules/.bin:$PATH

# Pas de fenêtre « recevoir les nouvelles de Jupyter » (elle interroge Internet au démarrage).
RUN jupyter labextension disable "@jupyterlab/apputils-extension:announcements"

WORKDIR /depot
EXPOSE 8888
CMD ["jupyter", "lab", "--ip=0.0.0.0", "--port=8888", "--no-browser", "--allow-root", \
     "--ServerApp.token=", "--ServerApp.password=", "--ServerApp.root_dir=/depot"]
