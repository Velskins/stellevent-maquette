// Stell'Event : en-tete, menu, barre de devis, formulaire
(() => {
  const corps = document.body;
  const entete = document.querySelector('.entete');
  const burger = document.querySelector('.burger');
  const menuMobile = document.querySelector('.menu-mobile');

  // En-tete : fond au defilement, se cache en descendant, revient en remontant
  // Pendant l'arrivee sur une section (clic sur une ancre), il reste cache pour ne pas couvrir le titre
  let dernier = 0;
  let versAncre = location.hash.length > 1;
  const majEntete = () => {
    const y = window.scrollY;
    entete.classList.toggle('defile', y > 30);
    const descend = (versAncre || y > dernier) && y > 500 && !corps.classList.contains('menu-ouvert');
    entete.classList.toggle('cache', descend);
    dernier = y;
  };
  addEventListener('scroll', majEntete, { passive: true });
  majEntete();
  document.querySelectorAll('a[href*="#"]').forEach(a => a.addEventListener('click', () => {
    if (a.hash.length > 1 && a.pathname === location.pathname) versAncre = true;
  }));
  ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach(t => addEventListener(t, () => { versAncre = false; }, { passive: true, capture: true }));

  // Menu telephone
  const horsMenu = document.querySelectorAll('main, .pied, .barre-devis, .entete__logo, .visuellement-cache');
  const fermerMenu = () => {
    corps.classList.remove('menu-ouvert');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Ouvrir le menu');
    horsMenu.forEach(e => { e.inert = false; });
  };
  burger.addEventListener('click', () => {
    const ouvert = corps.classList.toggle('menu-ouvert');
    burger.setAttribute('aria-expanded', String(ouvert));
    if (!ouvert) return fermerMenu();
    burger.setAttribute('aria-label', 'Fermer le menu');
    horsMenu.forEach(e => { e.inert = true; }); // le clavier reste dans le menu
    menuMobile.querySelector('a').focus();
  });
  menuMobile.querySelectorAll('a').forEach(a => a.addEventListener('click', fermerMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape' && corps.classList.contains('menu-ouvert')) { fermerMenu(); burger.focus(); } });
  matchMedia('(min-width:1061px)').addEventListener('change', fermerMenu);

  // Barre « Demander un devis » sur telephone : apres le haut de page, cachee pres du formulaire
  const barre = document.querySelector('.barre-devis');
  const haut = document.querySelector('.arrivee, .page-hero');
  const contact = document.querySelector('#contact');
  if (barre && haut && 'IntersectionObserver' in window) {
    let hautVisible = true, contactVisible = false;
    const maj = () => barre.classList.toggle('visible', !hautVisible && !contactVisible);
    new IntersectionObserver(([e]) => { hautVisible = e.isIntersecting; maj(); }).observe(haut);
    if (contact) new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; maj(); }, { threshold: .15 }).observe(contact);
  }

  // Arrivee depuis une autre page sur une ancre (#contact) : se recaler une fois les images chargees
  if (location.hash.length > 1) {
    const cible = document.getElementById(location.hash.slice(1));
    if (cible) addEventListener('load', () => cible.scrollIntoView({ behavior: 'instant', block: 'start' }));
  }

  // Formulaire de devis : le serveur verifie tout, le script affiche les erreurs sans recharger la page
  const form = document.querySelector('form.devis');
  if (form) {
    form.noValidate = true; // nos messages remplacent ceux du navigateur ; sans script, les siens restent
    const bouton = form.querySelector('button[type=submit]');
    const alerte = form.querySelector('.form__alerte');
    const secours = 'Écrivez-nous à contact-info@stellevent.com ou appelez le 06 34 18 65 64.';
    const messages = {
      nom: () => 'Indiquez votre nom et votre prénom.',
      email: c => c.validity.valueMissing ? 'Indiquez votre e-mail pour recevoir notre réponse.' : 'Cet e-mail est incomplet. Exemple : prenom@exemple.fr',
      date: c => c.validity.badInput ? 'Cette date est incomplète.' : 'Cette date est déjà passée.',
      personnes: () => 'Indiquez un nombre, par exemple 50.'
    };
    const marquer = (champ, texte) => {
      const erreur = document.getElementById(champ.id + '-erreur');
      champ.setAttribute('aria-invalid', String(Boolean(texte)));
      erreur.textContent = texte;
      erreur.hidden = !texte;
      return !texte;
    };
    const verifier = champ => {
      const vide = champ.required && champ.value.trim() === '';
      return marquer(champ, vide || !champ.validity.valid ? messages[champ.id](champ) : '');
    };
    const champs = Object.keys(messages).map(id => document.getElementById(id));
    champs.forEach(c => c.addEventListener('input', () => {
      if (c.getAttribute('aria-invalid') === 'true') verifier(c);
    }));

    form.addEventListener('submit', async e => {
      e.preventDefault();
      alerte.hidden = true;
      const faux = champs.filter(c => !verifier(c));
      if (faux.length) return faux[0].focus();

      bouton.disabled = true;
      bouton.textContent = 'Envoi en cours...';
      let reponse;
      try {
        await new Promise(r => setTimeout(r, 700)); // maquette : rien n'est envoye
        reponse = { envoye: true };
      } catch {
        reponse = { envoye: false, message: 'La connexion a été coupée et votre demande n\'est pas partie. Réessayez, ou ' + secours[0].toLowerCase() + secours.slice(1) };
      }
      bouton.disabled = false;
      bouton.textContent = 'Envoyer ma demande';

      if (reponse.envoye) {
        form.classList.add('envoye');
        return form.querySelector('.form__merci').focus();
      }
      const refuses = Object.entries(reponse.erreurs || {})
        .map(([id, texte]) => [document.getElementById(id), texte])
        .filter(([c]) => c && document.getElementById(c.id + '-erreur'));
      refuses.forEach(([c, texte]) => marquer(c, texte));
      if (refuses.length) return refuses[0][0].focus();
      alerte.textContent = reponse.message || secours;
      alerte.hidden = false;
    });
  }
})();
