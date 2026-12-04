const liste = document.querySelector('#liste');
const formulaire = document.querySelector('#formulaire');
const message = document.querySelector('#message');

function signaler(erreur) {
  message.textContent = erreur.message;
  message.className = 'erreur';
}

async function afficher() {
  try {
    const reponse = await fetch('/rdv');
    const rdvs = await reponse.json();
    if (!reponse.ok) throw new Error(rdvs.erreur || 'Lecture impossible');
    const elements = rdvs.map((rdv) => {
      const li = document.createElement('li');
      li.textContent = `${rdv.heure}  ${rdv.client}`;
      return li;
    });
    liste.replaceChildren(...elements);
  } catch (err) { signaler(err); }
}

formulaire.addEventListener('submit', async (evenement) => {
  evenement.preventDefault();
  try {
    const reponse = await fetch('/rdv', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ client: formulaire.client.value, heure: formulaire.heure.value }),
    });
    const corps = await reponse.json();
    message.textContent = reponse.ok ? 'Réservé !' : corps.erreur;
    message.className = reponse.ok ? 'ok' : 'erreur';
    await afficher();
  } catch (err) { signaler(err); }
});

afficher();
setInterval(afficher, 2000);
