const entete=document.querySelector('.entete'),burger=document.querySelector('.burger');
burger.addEventListener('click',()=>{const o=entete.classList.toggle('ouvert');burger.setAttribute('aria-expanded',o)});
document.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',()=>{entete.classList.remove('ouvert');burger.setAttribute('aria-expanded','false')}));
