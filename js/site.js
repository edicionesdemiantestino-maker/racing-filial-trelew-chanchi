;(function () {
  'use strict'

  function fg(cat, btn) {
    document.querySelectorAll('.g-t').forEach(function (t) {
      t.classList.remove('on')
    })
    btn.classList.add('on')
    document.querySelectorAll('.gi').forEach(function (i) {
      var show = cat === 'todos' || i.dataset.cat === cat
      i.style.display = show ? '' : 'none'
    })
  }

  window.fg = fg

  var nav = document.getElementById('site-nav')
  var toggle = document.getElementById('nav-toggle')
  if (nav && toggle) {
    function ajustarMenu() {
      if (!nav.classList.contains('nav-open')) return
      var alto = window.innerHeight - nav.getBoundingClientRect().bottom - 8
      nav.style.setProperty('--espacio-menu', Math.max(96, alto) + 'px')
    }
    window.addEventListener('resize', ajustarMenu)
    window.addEventListener('scroll', ajustarMenu, { passive: true })
    nav.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('nav-open')) {
        toggle.click()
        toggle.focus()
      }
    })
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('nav-open')
      ajustarMenu()
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false')
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú')
    })
    nav.querySelectorAll('.nav-menu a').forEach(function (a) {
      a.addEventListener('click', function () {
        if (nav.classList.contains('nav-open')) {
          nav.classList.remove('nav-open')
          toggle.setAttribute('aria-expanded', 'false')
          toggle.setAttribute('aria-label', 'Abrir menú')
        }
      })
    })
  }

  window.notifyInterest = function () {
    var input = document.querySelector('.notify input[type="email"]')
    var email = input && input.value.trim()
    if (!email || email.indexOf('@') < 1) {
      window.alert('Dejanos un email válido y te avisamos cuando esté el alta online.')
      return
    }
    window.alert('¡Gracias! Te avisamos cuando el sistema esté activo.')
    input.value = ''
  }

  const abrirCantos = document.getElementById('abrir-cantos')
  const cantos = document.getElementById('cantos')
  if (cantos && abrirCantos) {
    const audio = cantos.querySelector('audio')
    const pistas = Array.from(cantos.querySelectorAll('[data-pista]'))
    const estado = cantos.querySelector('[role=status]')
    let actual = 0
    let sesion = 0

    function errorDeAudio() {
      estado.textContent = 'No se pudo reproducir. Revisá tu conexión o elegí otra pista.'
    }

    function reproducir(indice) {
      if (!cantos.open) return
      const intento = ++sesion
      actual = indice
      pistas.forEach((boton, i) => boton.setAttribute('aria-pressed', String(i === actual)))
      audio.setAttribute('aria-label', 'Canto ' + (actual + 1) + ' de la hinchada')
      audio.src = 'assets/cantos/' + pistas[actual].dataset.pista
      audio.play().catch(() => {
        if (intento === sesion && cantos.open) errorDeAudio()
      })
    }

    audio.volume = 0.5
    audio.addEventListener('playing', () => {
      estado.textContent = 'Al cerrar el reproductor se detiene la música.'
    })
    audio.addEventListener('ended', () => reproducir((actual + 1) % pistas.length))
    audio.addEventListener('error', () => { if (cantos.open) errorDeAudio() })
    pistas.forEach((boton, i) => boton.addEventListener('click', () => reproducir(i)))
    abrirCantos.addEventListener('click', () => {
      cantos.showModal()
      abrirCantos.setAttribute('aria-expanded', 'true')
      reproducir(actual)
    })
    function cerrar() {
      if (cantos.open) cantos.close()
    }
    document.getElementById('cerrar-cantos').addEventListener('click', cerrar)
    cantos.addEventListener('click', e => {
      if (e.target !== cantos) return
      const caja = cantos.getBoundingClientRect()
      if (e.clientX < caja.left || e.clientX > caja.right || e.clientY < caja.top || e.clientY > caja.bottom) cerrar()
    })
    cantos.addEventListener('close', () => {
      if (cantos.open) return
      ++sesion
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      abrirCantos.setAttribute('aria-expanded', 'false')
    })
    window.addEventListener('pagehide', cerrar)
  }

  function externalLinksOpenNewTab() {
    var here = ''
    try {
      here = window.location.hostname
    } catch (e) {
      return
    }
    document.querySelectorAll('a[href]').forEach(function (a) {
      if (a.hasAttribute('data-same-tab')) return
      if (a.hasAttribute('download')) return
      var h = a.getAttribute('href')
      if (!h || h.charAt(0) === '#' || h.indexOf('javascript:') === 0) return
      var u
      try {
        u = new URL(h, window.location.href)
      } catch (err) {
        return
      }
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return
      if (!u.hostname || u.hostname === here) return
      var tg = (a.getAttribute('target') || '').toLowerCase()
      if (tg === '_self') return
      if (!a.getAttribute('target')) a.setAttribute('target', '_blank')
      var rel = (a.getAttribute('rel') || '').trim().split(/\s+/).filter(Boolean)
      if (rel.indexOf('noopener') === -1) rel.push('noopener')
      if (rel.indexOf('noreferrer') === -1) rel.push('noreferrer')
      a.setAttribute('rel', rel.join(' '))
    })
  }

  // Lightbox para fotos de galería (abrir completa sin descargar)
  var imgModal = document.getElementById('img-modal')
  var imgModalImg = document.getElementById('img-modal-img')
  var imgModalCloseBtn = document.getElementById('img-modal-close')
  var imgModalDl = document.getElementById('img-modal-dl')
  var imgModalOpen = document.getElementById('img-modal-open')
  var gal = document.getElementById('gal')
  var prevOverflow = ''

  function imgModalIsOpen() {
    return !!(imgModal && !imgModal.hasAttribute('hidden'))
  }

  function imgModalClose() {
    if (!imgModal) return
    imgModal.hidden = true
    imgModal.setAttribute('aria-hidden', 'true')
    if (imgModalImg) imgModalImg.removeAttribute('src')
    if (imgModalDl) {
      imgModalDl.setAttribute('href', '#')
      imgModalDl.removeAttribute('download')
    }
    if (imgModalOpen) imgModalOpen.setAttribute('href', '#')
    document.body.style.overflow = prevOverflow || ''
    prevOverflow = ''
  }

  function imgModalOpenWith(src, alt, dlHref, dlName) {
    if (!imgModal || !imgModalImg) return
    imgModalImg.setAttribute('src', src)
    imgModalImg.setAttribute('alt', alt || 'Foto de la galería')
    if (imgModalDl) {
      imgModalDl.setAttribute('href', dlHref || src)
      if (dlName) imgModalDl.setAttribute('download', dlName)
      else imgModalDl.setAttribute('download', '')
    }
    if (imgModalOpen) imgModalOpen.setAttribute('href', src)
    prevOverflow = document.body.style.overflow || ''
    document.body.style.overflow = 'hidden'
    imgModal.hidden = false
    imgModal.setAttribute('aria-hidden', 'false')
  }

  if (imgModal) {
    imgModal.addEventListener('click', function (ev) {
      var t = ev.target
      if (t && t.hasAttribute && t.hasAttribute('data-img-modal-close')) imgModalClose()
    })
  }

  if (imgModalCloseBtn) {
    imgModalCloseBtn.addEventListener('click', function (ev) {
      ev.preventDefault()
      imgModalClose()
    })
  }

  if (gal) {
    gal.addEventListener('click', function (ev) {
      var t = ev.target
      if (!t) return
      // No interferir con botón Descargar ni videos
      if (t.closest && t.closest('a.gi-dl')) return
      var gi = t.closest ? t.closest('.gi') : null
      if (!gi || gi.classList.contains('gi-video')) return
      var img = t.tagName === 'IMG' ? t : gi.querySelector('img')
      if (!img) return
      var src = img.getAttribute('src')
      if (!src) return
      var alt = img.getAttribute('alt') || ''
      var dl = gi.querySelector('a.gi-dl')
      var dlHref = dl ? dl.getAttribute('href') : src
      var dlName = dl ? dl.getAttribute('download') : ''
      imgModalOpenWith(src, alt, dlHref, dlName)
    })
  }

  externalLinksOpenNewTab()

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape' && ev.key !== 'Esc') return
    if (imgModalIsOpen()) imgModalClose()
  })
})()
document.addEventListener('DOMContentLoaded', () => {
  const themeBtn = document.getElementById('theme-toggle-btn');
  const themeIcon = document.getElementById('theme-icon');
  const themeText = document.getElementById('theme-text');
  const body = document.body;

  // Revisar si el usuario ya tenía un tema guardado
  const savedTheme = localStorage.getItem('filial_theme');
  if (savedTheme === 'academico') {
    body.classList.add('modo-academico');
    themeIcon.textContent = '🌙';
    themeText.textContent = 'Modo Noche';
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      body.classList.toggle('modo-academico');
      
      if (body.classList.contains('modo-academico')) {
        localStorage.setItem('filial_theme', 'academico');
        themeIcon.textContent = '🌙';
        themeText.textContent = 'Modo Noche';
      } else {
        localStorage.setItem('filial_theme', 'oscuro');
        themeIcon.textContent = '☀️';
        themeText.textContent = 'Modo Académico';
      }
    });
  }
});