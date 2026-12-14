// Stell'Event, maquette V2 : en-tete, menu, barre de devis, formulaire
(() => {
  const corps = document.body;
  const entete = document.querySelector('.entete');
  const burger = document.querySelector('.burger');
  const menuMobile = document.querySelector('.menu-mobile');

  // En-tete : fond au defilement, se cache en descendant, revient en remontant
  let dernier = 0;
  const majEntete = () => {
    const y = window.scrollY;
    entete.classList.toggle('defile', y > 30);
    const descend = y > dernier && y > 500 && !corps.classList.contains('menu-ouvert');
    entete.classList.toggle('cache', descend);
    dernier = y;
  };
  addEventListener('scroll', majEntete, { passive: true });
  majEntete();

  // Menu telephone
  const fermerMenu = () => {
    corps.classList.remove('menu-ouvert');
    burger.setAttribute('aria-expanded', 'false');
    menuMobile.setAttribute('aria-hidden', 'true');
  };
  burger.addEventListener('click', () => {
    const ouvert = corps.classList.toggle('menu-ouvert');
    burger.setAttribute('aria-expanded', String(ouvert));
    menuMobile.setAttribute('aria-hidden', String(!ouvert));
    if (ouvert) menuMobile.querySelector('a').focus();
  });
  menuMobile.querySelectorAll('a').forEach(a => a.addEventListener('click', fermerMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape') fermerMenu(); });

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
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const bouton = form.querySelector('button[type=submit]');
    bouton.disabled = true;
    bouton.firstChild.textContent = 'Envoi... ';
    setTimeout(() => { form.classList.add('envoye'); form.querySelector('.form__merci').focus(); }, 700);
  });
})();
