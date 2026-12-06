// Script pequeño (sin React) que se ejecuta mientras se lee el HTML: marca la página como
// animable y, cuando cada dibujo entra en pantalla, le pone la clase .visto una sola vez.
// Si el navegador no tiene IntersectionObserver o la persona pidió reducir movimiento,
// no hace nada y los dibujos se ven completos.
const codigo = `(function(){try{
var d=document.documentElement;
if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
d.classList.add('anima');
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');io.unobserve(e.target);}});},{rootMargin:'0px 0px -10% 0px',threshold:0.15});
function ver(){document.querySelectorAll('.ilus,.chat,.informe').forEach(function(el){io.observe(el);});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ver);else ver();
}catch(e){document.documentElement.classList.remove('anima');}})();`;

export function ActivarAnimaciones() {
  return <script dangerouslySetInnerHTML={{ __html: codigo }} />;
}
