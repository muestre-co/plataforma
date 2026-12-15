// Script pequeño (sin React) que se ejecuta mientras se lee el HTML: marca la página como
// animable y, cuando cada dibujo entra en pantalla, le pone la clase .visto una sola vez.
// Va una sola vez en el layout y también vigila las páginas que se abren sin recargar.
// Si el navegador no tiene IntersectionObserver o la persona pidió reducir movimiento,
// no hace nada y los dibujos se ven completos.
const codigo = `(function(){try{
var d=document.documentElement;
if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
d.classList.add('anima');
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');io.unobserve(e.target);}});},{rootMargin:'0px 0px 15% 0px',threshold:0});
function ver(){document.querySelectorAll('.ilus:not(.visto),.chat:not(.visto),.informe:not(.visto)').forEach(function(el){io.observe(el);});}
function iniciar(){ver();var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(ver,50);}).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
}catch(e){document.documentElement.classList.remove('anima');}})();`;

export function ActivarAnimaciones() {
  return <script dangerouslySetInnerHTML={{ __html: codigo }} />;
}
