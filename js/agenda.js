(() => {
  const agenda = document.getElementById('agenda-viajes');
  const general = document.getElementById('consulta-viajes');
  if (!agenda || !general) return;
  let anterior = '';
  window.addEventListener('message', event => {
    if (event.origin !== 'https://viaje-filial-chanchi-estevez.vercel.app' ||
        event.source !== document.getElementById('novedades-filial')?.contentWindow ||
        event.data?.tipo !== 'viajes-filial' || !Array.isArray(event.data.viajes)) return;
    const viajes = event.data.viajes;
    const firma = JSON.stringify(viajes);
    if (firma === anterior) return;
    anterior = firma;
    const tarjetas = viajes.map(viaje => {
      const tarjeta = document.createElement('article');
      tarjeta.className = 'vcard';
      const cuerpo = document.createElement('div');
      cuerpo.className = 'vcard-body';
      const titulo = document.createElement('h3');
      titulo.textContent = viaje.titulo;
      const info = document.createElement('p');
      info.textContent = [viaje.fecha && 'Salida · ' + viaje.fecha, viaje.lugar].filter(Boolean).join(' · ');
      const enlace = document.createElement('a');
      enlace.href = '#avisos-filial';
      enlace.textContent = 'Ver el aviso de la filial';
      cuerpo.append(titulo, info, enlace);
      if (viaje.consulta) {
        const contacto = document.createElement('a');
        contacto.href = 'https://wa.me/5492804588309?text=' + encodeURIComponent(viaje.consulta);
        contacto.target = '_blank';
        contacto.rel = 'noopener noreferrer';
        contacto.textContent = 'Consultar a Jony por WhatsApp ↗';
        const nota = document.createElement('p');
        nota.textContent = 'La consulta no reserva un lugar.';
        cuerpo.append(contacto, nota);
      }
      tarjeta.append(cuerpo);
      return tarjeta;
    });
    agenda.replaceChildren(...tarjetas);
    agenda.hidden = !tarjetas.length;
    general.hidden = !!tarjetas.length;
    const botonGeneral = document.querySelector('#viajes .viajes-cta-band');
    if (botonGeneral) botonGeneral.hidden = viajes.length > 0 && viajes.every(v => v.consulta);
  });
})();
