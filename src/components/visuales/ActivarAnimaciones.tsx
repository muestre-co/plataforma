// Script pequeño (sin React) que se ejecuta mientras se lee el HTML: marca la página como
// animable; los visuales (.vis) llevan la clase .activo solo mientras están en pantalla
// (fuera de ella se pausan sus bucles y sus animaciones SVG); el informe se anima una vez.
// Va una sola vez en el layout y también vigila las páginas que se abren sin recargar.
// Si el navegador no tiene IntersectionObserver o la persona pidió reducir movimiento,
// no hace nada y los dibujos se ven completos.
const codigo = `(function(){try{
var d=document.documentElement;
if(!('IntersectionObserver' in window))return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches){var q=function(){document.querySelectorAll('.vis svg').forEach(function(s){s.pauseAnimations&&s.pauseAnimations();});};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',q):q();return;}
d.classList.add('anima');
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');io.unobserve(e.target);}});},{rootMargin:'0px 0px 15% 0px',threshold:0});
var vistos=new WeakSet();
var vi=new IntersectionObserver(function(es){es.forEach(function(e){var s=e.target.querySelector('svg');e.target.classList.toggle('activo',e.isIntersecting);if(s&&s.pauseAnimations){e.isIntersecting?s.unpauseAnimations():s.pauseAnimations();}});},{rootMargin:'10% 0px 10% 0px'});
function ver(){document.querySelectorAll('.informe:not(.visto)').forEach(function(el){io.observe(el);});document.querySelectorAll('.vis').forEach(function(el){if(!vistos.has(el)){vistos.add(el);vi.observe(el);}});}
function iniciar(){ver();var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(ver,50);}).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
}catch(e){document.documentElement.classList.remove('anima');}})();`;

export function ActivarAnimaciones() {
  return <script dangerouslySetInnerHTML={{ __html: codigo }} />;
}
