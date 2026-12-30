(() => {
  const app = 'https://viaje-filial-chanchi-estevez.vercel.app';
  const grilla = document.getElementById('gal');
  const portada = document.getElementById('ultimas-fotos');
  if (!grilla && !portada) return;
  const visor = document.getElementById('visor-foto');
  const estado = document.getElementById('estado-galeria');
  const filtros = document.querySelectorAll('.btn-filtro');
  const secciones = {'Somos Filial':'filial', 'La Academia':'academia', 'Nuestra historia':'historia',
    'Nuestro padrino':'chanchi', 'Videos y saludos':'videos'};
  let filtro = 'todos';
  let anterior = '';
  let cargando = false;
  let enlazada = false;
  const originales = new Map();
  const crear = (tipo, clase) => {
    const el = document.createElement(tipo);
    el.className = clase;
    return el;
  };

  function ruta(valor) {
    const url = new URL(valor,app);
    if (url.origin === app && url.pathname.startsWith('/archivo-filial/')) return url.href;
    if (url.origin === 'https://dwjrwnwuktkvdggjnjrh.supabase.co' &&
        url.pathname.startsWith('/storage/v1/object/public/novedades-filial/galeria-')) return url.href;
    throw Error('Archivo no reconocido');
  }

  const movil = matchMedia('(max-width:820px)');
  const pagina = crear('div','paginador');
  pagina.hidden = true;
  pagina.innerHTML = '<button type="button">Anterior</button><span aria-live="polite"></span><button type="button">Siguiente</button>';
  const controles = pagina.querySelectorAll('button');
  const lote = 6;
  let numero = 0;
  function filtrar() {
    const matches = Array.from(grilla.children).filter(item =>
      filtro === 'todos' || filtro === (item.dataset.seccion || item.dataset.cat) ||
      (['viajes','estadio','hinchada'].includes(filtro) && filtro === item.dataset.cat) ||
      (filtro === 'videos' && item.classList.contains('gi-video')));
    const total = Math.ceil(matches.length / lote);
    if (!enlazada && location.hash.startsWith('#foto-')) {
      const posicion = matches.findIndex(item=>'#'+item.id===location.hash);
      if (posicion>=0) numero = Math.floor(posicion/lote);
    }
    numero = Math.max(0,Math.min(numero,total-1));
    const visibles = new Set(movil.matches ? matches.slice(numero*lote,(numero+1)*lote) : matches);
    for (const item of grilla.children) {
      item.hidden = !visibles.has(item);
      if (item.hidden) item.querySelector('video')?.pause();
    }
    pagina.hidden = !movil.matches || total<2;
    controles[0].disabled = numero===0;
    controles[1].disabled = numero>=total-1;
    pagina.querySelector('span').textContent = (numero+1)+' de '+total;
    estado.textContent = matches.length + (matches.length === 1 ? ' publicación' : ' publicaciones');
  }

  if (grilla) {
    document.body.classList.add('archivo-movil');
    grilla.after(pagina);
    movil.addEventListener('change',filtrar);
    controles.forEach((boton,i)=>boton.onclick=()=>{
      enlazada = true;
      numero += i===0 ? -1 : 1;
      filtrar();
      estado.scrollIntoView({block:'start',behavior:'instant'});
    });
  }

  function prepararFoto(item,src) {
    const img = item.querySelector('img');
    const boton = crear('button','ampliar-foto');
    boton.type = 'button';
    boton.setAttribute('aria-label','Ampliar ' + img.alt);
    boton.addEventListener('click',()=>{
      const foto = visor.querySelector('img');
      foto.onerror = item.dataset.vista ? () => {
        foto.onerror = null;
        if (visor.open) foto.src = src;
      } : null;
      foto.src = item.dataset.vista || src;
      foto.alt = img.alt;
      document.getElementById('nombre-foto').textContent = img.alt;
      visor.showModal();
    });
    item.append(boton);
  }

  if (grilla) {
    for (const item of grilla.children) {
      originales.set(item.id.slice(5),item);
      if (item.querySelector('img')) prepararFoto(item,item.dataset.foto || item.querySelector('.gi-dl').href);
    }
    document.getElementById('cerrar-foto').onclick = ()=>visor.close();
    visor.onclose = ()=>{
      const foto = visor.querySelector('img');
      foto.onerror = null;
      foto.removeAttribute('src');
    };
    filtros.forEach(boton=>boton.addEventListener('click',()=>{
      filtros.forEach(f=>f.setAttribute('aria-pressed',String(f===boton)));
      filtro = boton.dataset.filtro;
      numero = 0;
      enlazada = true;
      filtrar();
    }));
    filtrar();
  }

  function tarjeta(x) {
    const cat = secciones[x.seccion];
    const archivo = originales.get(x.id);
    if (archivo) {
      archivo.dataset.seccion = cat;
      if (!x.duracion) archivo.dataset.vista = ruta(x.src);
      return archivo;
    }
    const item = crear('div',x.duracion ? 'gi gi-video' : 'gi');
    item.id = 'foto-' + x.id;
    item.dataset.cat = cat;
    if (x.duracion) {
      const video = crear('video','');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'none';
      video.poster = ruta(x.mini);
      video.src = ruta(x.src);
      video.setAttribute('aria-label',x.titulo);
      item.append(video);
    } else {
      const img = crear('img','');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = x.titulo;
      img.src = ruta(x.mini);
      item.append(img);
      prepararFoto(item,ruta(x.src));
    }
    const titulo = crear('div','gi-ov gi-ov--static');
    const texto = crear('span','gi-tag');
    texto.textContent = x.titulo;
    titulo.append(texto);
    item.append(titulo);
    return item;
  }

  function destacada(x) {
    const a = crear('a','foto-destacada');
    a.href = 'galeria.html#foto-' + x.id;
    const img = crear('img','');
    img.src = ruta(x.mini);
    img.alt = '';
    img.loading = 'lazy';
    const texto = crear('span','');
    texto.textContent = (x.duracion ? '▶ ' : '') + x.titulo;
    a.append(img,texto);
    return a;
  }

  function viendoContenido() {
    return visor?.open || Array.from(grilla?.querySelectorAll('video') || []).some(v => !v.paused);
  }

  async function cargar() {
    if (cargando || document.hidden || viendoContenido()) return;
    cargando = true;
    const control = new AbortController();
    const limite = setTimeout(()=>control.abort(),10000);
    try {
      const res = await fetch(app + '/api/galeria' + (portada ? '?vista=portada' : ''),
        {credentials:'omit',signal:control.signal});
      if (!res.ok) throw Error();
      const lista = await res.json();
      const firma = JSON.stringify(lista);
      if (firma === anterior || viendoContenido()) return;
      if (portada) portada.replaceChildren(...lista.map(destacada));
      else {
        const items = lista.map(tarjeta);
        const ids = new Set(lista.map(x=>x.id));
        for (const [id,el] of originales) if (!ids.has(id)) items.push(el);
        grilla.replaceChildren(...items);
        filtrar();
        if (!enlazada && location.hash.startsWith('#foto-')) {
          const item = document.getElementById(location.hash.slice(1));
          item?.scrollIntoView({block:'center',behavior:'instant'});
          enlazada = true;
        }
      }
      anterior = firma;
    } catch {
      if (estado) estado.textContent = 'Sin actualización. Podés consultar el archivo histórico.';
      anterior = '';
    } finally { clearTimeout(limite); cargando = false; }
  }

  function iniciar(){
    cargar();
    document.addEventListener('visibilitychange',cargar);
    window.addEventListener('focus',cargar);
    setInterval(cargar,60000);
  }
  if (portada && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){observer.disconnect();iniciar();}
    },{rootMargin:'500px'});
    observer.observe(portada);
  } else iniciar();
})();
