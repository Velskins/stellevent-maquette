// Stell'Event, maquette V2 : en-tete, menu, barre de devis, formulaire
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
  const haut = document.querySelector('.hero, .page-hero');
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

  // Formulaire de la maquette : rien n'est envoye
  const form = document.querySelector('form.devis');
  const messages = {
    nom: () => 'Indiquez votre nom et votre prénom.',
    email: c => c.validity.valueMissing ? 'Indiquez votre e-mail pour recevoir notre réponse.' : 'Cet e-mail est incomplet. Exemple : prenom@exemple.fr'
  };
  const verifier = champ => {
    const bon = champ.value.trim() !== '' && champ.validity.valid;
    const erreur = document.getElementById(champ.id + '-erreur');
    champ.setAttribute('aria-invalid', String(!bon));
    erreur.hidden = bon;
    erreur.textContent = bon ? '' : messages[champ.id](champ);
    return bon;
  };
  if (form) form.querySelectorAll('[required]').forEach(c => c.addEventListener('input', () => {
    if (c.getAttribute('aria-invalid') === 'true') verifier(c);
  }));
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const faux = [...form.querySelectorAll('[required]')].filter(c => !verifier(c));
    if (faux.length) return faux[0].focus();
    const bouton = form.querySelector('button[type=submit]');
    bouton.disabled = true;
    bouton.textContent = 'Envoi...';
    setTimeout(() => { form.classList.add('envoye'); form.querySelector('.form__merci').focus(); }, 700);
  });
})();
