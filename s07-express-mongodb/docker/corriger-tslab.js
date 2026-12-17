// Exécuté une fois, à la construction de la machine (voir Dockerfile).
// tslab vérifie les cellules comme TypeScript, même en JavaScript : il refuserait du code juste
// (« Property 'map' does not exist on type 'string' »), avec des messages qui ne viennent pas de
// Node.js. On garde les erreurs de syntaxe (codes 1xxx) et la détection des await au premier niveau,
// et l'on ignore les messages sur les types (codes 2000 et plus) : les erreurs restantes sont celles
// de Node.js, comme dans un projet.
const fs = require('node:fs');

const fichier = require.resolve('tslab/dist/converter.js');
const avant = 'hasToplevelAwait = true;\n                continue;\n            }';
const code = fs.readFileSync(fichier, 'utf8');
if (!code.includes(avant)) {
  console.error('corriger-tslab : version de tslab inattendue, correctif non appliqué');
  process.exit(1);
}
const apres = avant + '\n            if (d.code >= 2000) {\n                continue;\n            }';
fs.writeFileSync(fichier, code.replace(avant, apres));
console.log('corriger-tslab : vérification des types désactivée');
