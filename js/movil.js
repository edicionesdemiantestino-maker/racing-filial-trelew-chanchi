// La página completa sigue disponible en escritorio y si el navegador no ejecuta JS.
(() => {
  const main = document.querySelector('#contenido-principal');
  const nav = document.querySelector('#site-nav');
  if (!main || !nav) return;
  const media = matchMedia('(max-width: 820px)');
  const temas = [
    ['inicio','Inicio'], ['viajes','Viajes'], ['estadisticas','Fixture y tabla'],
    ['socios','Socios'], ['galeria','Galería'], ['noticias','Noticias'],
    ['contacto','Contacto'], ['radio-vivo','Radio'], ['racing-pass','RacingPass'],
    ['faq','Preguntas'], ['testimonios','Testimonios'], ['escudo','El escudo'], ['tienda','Tienda'],
  ];
  const secciones = temas.map(([id])=>document.getElementById(id));
  if (secciones.some(el => !el)) return;
  const barra = document.createElement('div');
  barra.className = 'movil-barra';
  barra.setAttribute('role','navigation');
  barra.setAttribute('aria-label','Secciones de la portada');
  barra.innerHTML = '<button type="button" aria-label="Sección anterior">‹</button><div class="movil-pestanas"></div><button type="button" aria-label="Sección siguiente">›</button>';
  const pista = barra.querySelector('.movil-pestanas');
  const enlaces = temas.map(([id, titulo])=>{
    const a = document.createElement('a');
    a.href = '#' + id;
    a.textContent = titulo;
    pista.append(a);
    return a;
  });
  nav.after(barra);
  const indice = document.getElementById('movil-indice');
  const inicio = [document.querySelector('.band'), document.getElementById('avisos-filial'), indice];
  const botones = barra.querySelectorAll('button');
  let actual = 0;
  let origen;
  let anteriores = [];
  function destino(hash) {
    const objetivo = document.getElementById(hash.slice(1));
    return Math.max(0,secciones.findIndex(s=>s.contains(objetivo)));
  }
  function mostrar(desplazar) {
    const movil = media.matches;
    document.body.classList.toggle('en-movil',movil);
    if (!movil) {
      anteriores.forEach(el=>el.classList.remove('movil-oculto','movil-entrada'));
      anteriores = [];
      if (desplazar) document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
      return;
    }
    actual = destino(location.hash);
    anteriores = [...secciones,...inicio];
    secciones.forEach((el,i)=>{
      el.classList.toggle('movil-oculto',i!==actual);
      el.classList.toggle('movil-entrada',i===actual);
      if (i===actual) enlaces[i].setAttribute('aria-current','page');
      else enlaces[i].removeAttribute('aria-current');
    });
    inicio.forEach(el=>el.classList.toggle('movil-oculto',actual!==0));
    botones[0].disabled = actual===0;
    botones[1].disabled = actual===temas.length-1;
    const activo = enlaces[actual];
    pista.scrollLeft = activo.offsetLeft - (pista.clientWidth-activo.offsetWidth)/2;
    if (!desplazar) return;
    if (nav.classList.contains('nav-open')) document.getElementById('nav-toggle').click();
    const meta = document.getElementById(location.hash.slice(1));
    if (meta && !secciones.includes(meta) && main.contains(meta)) meta.scrollIntoView({behavior:'instant'});
    else window.scrollTo({top:0,behavior:'instant'});
    if (document.activeElement===document.body || !document.activeElement?.offsetWidth) activo.focus({preventScroll:true});
  }
  function ir(hash) {
    if (hash!==location.hash) history.pushState(null,'',hash);
    mostrar(true);
  }
  function mover(paso) {
    const tema = temas[actual+paso];
    if (tema) ir('#'+tema[0]);
  }
  botones[0].onclick = ()=>mover(-1);
  botones[1].onclick = ()=>mover(1);
  document.addEventListener('click',event=>{
    if (!media.matches || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const a = event.target.closest('a[href^="#"]');
    if (!a || !main.contains(document.getElementById(a.hash.slice(1)))) return;
    event.preventDefault();
    ir(a.hash);
  });
  main.addEventListener('touchstart',event=>{
    origen = null;
    if (!media.matches || event.touches.length!==1 || event.target.closest('input,textarea,select,button,a,video,audio,iframe,summary,.esc-ev-grid,[contenteditable]')) return;
    const t = event.touches[0];
    if (t.clientX>26 && t.clientX<innerWidth-26) origen = [t.clientX,t.clientY];
  },{passive:true});
  main.addEventListener('touchcancel',()=>{origen=null;},{passive:true});
  main.addEventListener('touchend',event=>{
    if (!origen || !media.matches || event.touches.length) return;
    const t = event.changedTouches[0];
    const dx = t.clientX - origen[0], dy = t.clientY - origen[1];
    origen = null;
    if (Math.abs(dx)>65 && Math.abs(dx)>2*Math.abs(dy) && !window.getSelection()?.toString()) mover(dx<0 ? 1 : -1);
  },{passive:true});
  window.addEventListener('hashchange',()=>{ if (media.matches) mostrar(true); });
  media.addEventListener('change',()=>mostrar(true));
  mostrar(!!location.hash);
})();
