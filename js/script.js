/* ═══════════════════════════════════════
   CONTROL DE PLAGAS — SCRIPT.JS
   Navegación, testimonios, formularios, init
   ═══════════════════════════════════════ */

/* ══ DIÁLOGOS ══ */

/**
 * @description Abre y cierra un diálogo modal llevando el foco adentro,
 * reteniéndolo con Tab y devolviéndolo al cerrar. Escape cierra.
 */
window.crearDialogo = function crearDialogo(overlay, claseAbierto, alCerrar) {
  let previo = null;

  function teclas(e) {
    if (e.key === 'Escape') { cerrar(); return; }
    if (e.key !== 'Tab') return;
    const focos = Array.from(overlay.querySelectorAll('a[href], button:not([disabled])'))
      .filter((n) => n.offsetParent !== null);
    if (!focos.length) return;
    const primero = focos[0];
    const ultimo = focos[focos.length - 1];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  }

  function abrir() {
    if (overlay.classList.contains(claseAbierto)) return;
    previo = document.activeElement;
    overlay.classList.add(claseAbierto);
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', teclas);
    overlay.querySelector('button')?.focus({ preventScroll: true });
  }

  function cerrar() {
    if (!overlay.classList.contains(claseAbierto)) return;
    overlay.classList.remove(claseAbierto);
    document.body.style.overflow = '';
    document.removeEventListener('keydown', teclas);
    if (previo && previo.isConnected) previo.focus({ preventScroll: true });
    if (alCerrar) alCerrar();
  }

  return { abrir, cerrar };
};

/* ══ HAMBURGER MENU ══ */

/**
 * @description Inicializa el menú hamburguesa para móvil
 */
function initMobileMenu() {
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.querySelector('.nav__links');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    menu.classList.toggle('nav__links--open');
    document.body.style.overflow = isOpen ? '' : 'hidden';
  });

  document.addEventListener('click', (e) => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    if (!isOpen) return;
    if (!menu.contains(e.target) && !toggle.contains(e.target)) {
      toggle.setAttribute('aria-expanded', 'false');
      menu.classList.remove('nav__links--open');
      document.body.style.overflow = '';
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('nav__links--open');
    document.body.style.overflow = '';
    toggle.focus();
  });

  const links = menu.querySelectorAll('a');
  links.forEach((link) => {
    link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      menu.classList.remove('nav__links--open');
      document.body.style.overflow = '';
    });
  });
}

/* ══ TESTIMONIALS CAROUSEL ══ */

/**
 * @description Carrusel de testimonios en móvil. En escritorio el CSS los
 * muestra todos a la vez y los controles se ocultan.
 */
function initTestimonials() {
  const track = document.querySelector('.testimonials__track');
  const prevBtn = document.querySelector('.testimonials__btn--prev');
  const nextBtn = document.querySelector('.testimonials__btn--next');
  const dotsContainer = document.querySelector('.testimonials__dots');
  if (!track) return;

  const slides = track.querySelectorAll('.testimonial');
  const total = slides.length;
  let currentIndex = 0;
  const enCarrusel = window.matchMedia('(max-width: 899px)');

  if (!total) return;

  function goTo(index) {
    currentIndex = ((index % total) + total) % total;
    track.style.transform = enCarrusel.matches ? `translateX(-${currentIndex * 100}%)` : '';

    slides.forEach((slide, i) => {
      const activo = !enCarrusel.matches || i === currentIndex;
      slide.setAttribute('aria-hidden', activo ? 'false' : 'true');
    });

    if (dotsContainer) {
      const dots = dotsContainer.querySelectorAll('.testimonials__dot');
      dots.forEach((dot, i) => {
        dot.classList.toggle('testimonials__dot--active', i === currentIndex);
      });
    }
  }

  function next() {
    goTo(currentIndex + 1);
  }

  function prev() {
    goTo(currentIndex - 1);
  }

  if (dotsContainer) {
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'testimonials__dot';
      dot.setAttribute('aria-label', `Ir al testimonio ${i + 1}`);
      if (i === 0) dot.classList.add('testimonials__dot--active');
      dot.addEventListener('click', () => {
        goTo(i);
      });
      dotsContainer.appendChild(dot);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prev();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      next();
    });
  }

  enCarrusel.addEventListener('change', () => goTo(currentIndex));
  goTo(0);
}

/* ══ FORM VALIDATION ══ */

/**
 * @description Valida un campo individual y muestra/oculta error
 * @param {HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement} field
 * @returns {boolean}
 */
function validateField(field) {
  const errorEl = field.parentElement.querySelector('.form__error');
  const value = field.value.trim();
  let isValid = true;
  let message = '';

  field.classList.remove('form__input--error', 'form__select--error', 'form__textarea--error');

  if (field.hasAttribute('required') && !value) {
    isValid = false;
    message = 'Este campo es obligatorio';
  } else if (field.type === 'email' && value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      isValid = false;
      message = 'Ingresa un correo electrónico válido';
    }
  } else if (field.id === 'phone' && value) {
    const phoneRegex = /^[\d\s\-\+\(\)]{7,15}$/;
    if (!phoneRegex.test(value)) {
      isValid = false;
      message = 'Ingresa un teléfono válido (7-15 dígitos)';
    }
  }

  if (!isValid) {
    const errorClass =
      field.tagName === 'SELECT' ? 'form__select--error'
      : field.tagName === 'TEXTAREA' ? 'form__textarea--error'
      : 'form__input--error';
    field.classList.add(errorClass);
  }
  field.setAttribute('aria-invalid', String(!isValid));

  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.toggle('form__error--visible', !isValid);
  }

  return isValid;
}

/**
 * @description Inicializa validación en tiempo real del formulario
 */
function initFormValidation() {
  const form = document.querySelector('.form');
  if (!form) return;

  /* El honeypot queda fuera de la validación: está oculto y no es un campo real. */
  const fields = form.querySelectorAll('input:not([name="_gotcha"]), textarea, select');

  fields.forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('form__input--error') ||
          field.classList.contains('form__textarea--error') ||
          field.classList.contains('form__select--error')) {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const statusEl = form.querySelector('.form__status');
    const submitBtn = form.querySelector('.form__submit');

    /* Honeypot anti-spam: solo un bot rellena este campo oculto. */
    const honeyField = form.querySelector('input[name="_gotcha"]');
    if (honeyField && honeyField.value.trim() !== '') {
      if (statusEl) {
        statusEl.className = 'form__status form__status--visible form__status--error';
        statusEl.textContent = 'Error al enviar. Intenta de nuevo.';
      }
      return;
    }

    let allValid = true;

    fields.forEach((field) => {
      if (!validateField(field)) {
        allValid = false;
      }
    });

    if (!allValid) {
      const firstError = form.querySelector('.form__input--error, .form__textarea--error, .form__select--error');
      if (firstError) firstError.focus();
      return;
    }

    if (statusEl) {
      statusEl.className = 'form__status form__status--visible form__status--loading';
      statusEl.textContent = 'Enviando solicitud...';
    }

    if (submitBtn) {
      submitBtn.disabled = true;
    }

    /* Enviar a Formspree */
    try {
      const formData = new FormData(form);
      const res = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' },
      });
      if (res.ok) {
        if (statusEl) {
          statusEl.className = 'form__status form__status--visible form__status--success';
          statusEl.innerHTML = '¡Solicitud enviada con éxito! Te contactaremos pronto. ' +
            '<a href="https://wa.me/573147781700?text=Hola%2C%20acabo%20de%20enviar%20el%20formulario%20y%20quiero%20respuesta%20inmediata" ' +
            'target="_blank" rel="noopener">¿Quieres respuesta inmediata? Escríbenos por WhatsApp</a>';
        }
        document.dispatchEvent(new CustomEvent('formulario:enviado'));
        form.reset();
        fields.forEach((f) => {
          f.classList.remove('form__input--error', 'form__textarea--error', 'form__select--error');
          const err = f.parentElement.querySelector('.form__error');
          if (err) err.classList.remove('form__error--visible');
        });
      } else {
        throw new Error('Error en el servidor');
      }
    } catch {
      if (statusEl) {
        statusEl.className = 'form__status form__status--visible form__status--error';
        statusEl.textContent = 'No se pudo enviar la solicitud. Revisa tu conexión e intenta de nuevo, o escríbenos por WhatsApp.';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
      }
    }
  });
}

/* ══ ACTIVE NAV LINK ══ */

/**
 * @description Marca el link de navegación activo según la página actual
 */
function setActiveNavLink() {
  const currentPath = window.location.pathname.split('/').pop();
  const normalizedPath = (!currentPath || currentPath === '' || currentPath === 'index.html') ? 'index.html' : currentPath;
  const links = document.querySelectorAll('.nav__link');

  links.forEach((link) => {
    link.classList.remove('nav__link--active');
    const href = link.getAttribute('href');
    if (href === normalizedPath) {
      link.classList.add('nav__link--active');
    }
  });
}

/* ══ SMOOTH SCROLL ANCHOR ══ */

/**
 * @description Smooth scroll para anclas internas (#)
 */
function initSmoothScroll() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      target.scrollIntoView({ behavior, block: 'start' });
    }
  });
}

/* ══ COTIZADOR AUTOMÁTICO ══ */

const COTIZADOR_WHATSAPP = 'https://wa.me/573147781700?text=';

function initCotizador() {
  const tipos = Array.from(document.querySelectorAll('input[name="cot-tipo"]'));
  const metros = document.getElementById('cot-metros');
  const metrosRange = document.getElementById('cot-metros-range');
  const urgente = document.getElementById('cot-urgente');
  const garantia = document.getElementById('cot-garantia');
  const calcular = document.getElementById('cot-calcular');
  const resultado = document.getElementById('cot-resultado');
  const precioEl = document.getElementById('cot-precio');
  const detalle = document.getElementById('cot-detalle');
  const waBtn = document.getElementById('cot-wa-btn');
  const estado = document.getElementById('cot-estado');

  if (!tipos.length || !metros || !calcular || !precioEl || !resultado) return;

  const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let precioMostrado = 0;
  let animacionPrecio = null;

  function formatear(valor) {
    return '$' + Math.round(valor).toLocaleString('es-CO');
  }

  function calcPrecio() {
    const selec = tipos.find((tipo) => tipo.checked);
    const base = selec ? parseInt(selec.dataset.precio, 10) || 0 : 0;
    const nombre = selec ? (selec.dataset.nombre || selec.value) : 'Sin seleccionar';
    const m = Math.max(20, Math.min(2000, parseInt(metros.value, 10) || 100));
    const factorMetros = Math.max(1, m / 100);
    const extraUrgente = urgente?.checked ? 30000 : 0;
    const extraGarantia = garantia?.checked ? 25000 : 0;
    const total = Math.round((base * factorMetros) + extraUrgente + extraGarantia);
    return { total, base, factorMetros, m, extraUrgente, extraGarantia, nombre };
  }

  /* Anima el número del precio para que el cambio se sienta vivo.
     Cancela la animación anterior para que un cambio rápido de servicio
     no deje un precio viejo escrito en pantalla. */
  function pintarPrecio(total, animar) {
    cancelAnimationFrame(animacionPrecio);

    if (!animar || movimientoReducido || !precioMostrado) {
      precioMostrado = total;
      precioEl.textContent = formatear(total);
      return;
    }

    const desde = precioMostrado;
    const inicio = performance.now();
    const paso = (ahora) => {
      const p = Math.min(1, Math.max(0, (ahora - inicio) / 300));
      precioMostrado = desde + (total - desde) * (1 - Math.pow(1 - p, 3));
      precioEl.textContent = formatear(precioMostrado);
      if (p < 1) animacionPrecio = requestAnimationFrame(paso);
    };
    animacionPrecio = requestAnimationFrame(paso);
  }

  function actualizar({ animar = false } = {}) {
    const data = calcPrecio();

    if (!data.base) {
      resultado.style.display = 'none';
      waBtn.href = '#';
      return;
    }

    resultado.style.display = 'flex';
    pintarPrecio(data.total, animar);

    detalle.innerHTML = `
      <div><strong>${data.nombre}</strong></div>
      <div>${data.m} m² · base ${formatear(data.base)} por cada 100 m²</div>
      ${data.extraUrgente ? '<div>+ Urgente hoy: $30.000</div>' : ''}
      ${data.extraGarantia ? '<div>+ Garantía extendida: $25.000</div>' : ''}
      <div class="cotizador__nota">Precio estimado. El valor final se confirma con una inspección gratuita.</div>
    `;

    const lineas = [
      'Hola, quiero una cotización de fumigación en Cali.',
      `Servicio: ${data.nombre}`,
      `Área aproximada: ${data.m} m²`,
      `Precio estimado: ${formatear(data.total)}`,
      data.extraUrgente ? 'Atención: urgente para hoy' : '',
      data.extraGarantia ? 'Incluir garantía extendida' : '',
      '¿Podemos agendar una visita?'
    ].filter(Boolean);

    waBtn.href = COTIZADOR_WHATSAPP + encodeURIComponent(lineas.join('\n'));
  }

  tipos.forEach((tipo) => {
    tipo.addEventListener('change', () => actualizar({ animar: true }));
  });

  metros.addEventListener('input', () => {
    metrosRange.value = metros.value;
    actualizar();
  });

  metrosRange.addEventListener('input', () => {
    metros.value = metrosRange.value;
    actualizar();
  });

  urgente?.addEventListener('change', () => actualizar({ animar: true }));
  garantia?.addEventListener('change', () => actualizar({ animar: true }));

  calcular.addEventListener('click', () => {
    const data = calcPrecio();

    if (!data.base) {
      if (estado) estado.textContent = 'Selecciona un servicio para calcular tu cotización.';
      return;
    }

    actualizar({ animar: true });
    resultado.classList.add('cotizador__resultado--ready');

    if (estado) {
      estado.textContent = '¡Listo! Abrimos WhatsApp con tu cotización en un clic.';
    }

    document.dispatchEvent(new CustomEvent('cotizador:calcular', { detail: data }));

    /* Abre WhatsApp desde el gesto del usuario. Si el navegador lo bloquea,
       el botón verde de abajo sigue funcionando como respaldo. */
    window.setTimeout(() => {
      window.open(waBtn.href, '_blank', 'noopener');
    }, movimientoReducido ? 80 : 450);
  });

  actualizar();
}

/* ══ GALERÍA Y LIGHTBOX ══ */

function initGaleria() {
  const filtros = document.querySelectorAll('.galeria__filter-btn');
  const items = Array.from(document.querySelectorAll('.galeria__item'));
  const fotos = items.filter(it => !it.classList.contains('galeria__item--video'));
  const videos = items.filter(it => it.classList.contains('galeria__item--video'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  let currentIndex = 0;

  if (!items.length) return;

  function pausarVideo(item) {
    const v = item.querySelector('.galeria__video');
    if (v && !v.paused) v.pause();
    item.classList.remove('is-playing');
  }

  /* Los posters de los videos pesan ~120 KB y están bajo el pliegue:
     se asignan solo cuando el usuario se acerca a la galería. */
  const videosConPoster = Array.from(document.querySelectorAll('video[data-poster]'));
  if (videosConPoster.length) {
    const cargarPoster = (video) => {
      if (!video.dataset.poster) return;
      video.poster = video.dataset.poster;
      video.removeAttribute('data-poster');
    };

    if ('IntersectionObserver' in window) {
      const obsPoster = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          cargarPoster(entry.target);
          obsPoster.unobserve(entry.target);
        });
      }, { rootMargin: '400px 0px' });
      videosConPoster.forEach((video) => obsPoster.observe(video));
    } else {
      videosConPoster.forEach(cargarPoster);
    }
  }

  /* ── Resumen: al entrar se muestran las primeras y un botón para el resto ── */
  const grid = document.getElementById('galeria-grid');
  const RESUMEN = 9;
  let verTodas = null;
  if (grid && items.length > RESUMEN) {
    verTodas = document.createElement('button');
    verTodas.type = 'button';
    verTodas.className = 'btn btn--secondary-dark galeria__mas';
    verTodas.textContent = `Ver los ${items.length} trabajos`;
    grid.classList.add('galeria__grid--resumen');
    grid.after(verTodas);
    verTodas.addEventListener('click', () => {
      grid.classList.remove('galeria__grid--resumen');
      verTodas.remove();
      verTodas = null;
      items[RESUMEN].focus({ preventScroll: true });
    });
  }

  /* ── Filtros por categoría ── */
  filtros.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filtros.forEach(b => {
        const activo = b === btn;
        b.classList.toggle('galeria__filter-btn--active', activo);
        b.setAttribute('aria-pressed', activo ? 'true' : 'false');
      });
      if (verTodas) {
        grid.classList.toggle('galeria__grid--resumen', filter === 'all');
        verTodas.hidden = filter !== 'all';
      }

      items.forEach(item => {
        const visible = filter === 'all' || item.dataset.categoria === filter;
        if (visible) {
          item.style.display = '';
        } else {
          pausarVideo(item);
          item.style.display = 'none';
        }
      });
    });
  });

  /* ── Videos: reproducir / pausar al hacer clic ── */
  videos.forEach(item => {
    const video = item.querySelector('.galeria__video');
    if (!video) return;
    item.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      item.click();
    });
    item.addEventListener('click', () => {
      if (video.paused) {
        videos.forEach(pausarVideo);
        item.classList.add('is-playing');
        const p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => item.classList.remove('is-playing'));
        }
      } else {
        pausarVideo(item);
      }
    });
    video.addEventListener('ended', () => item.classList.remove('is-playing'));
  });

  /* ── Lightbox ── */
  if (!lightbox || !lightboxImg) return;

  const dialogo = window.crearDialogo(lightbox, 'lightbox--open', () => {
    document.removeEventListener('keydown', onKeydown);
  });

  function fotosVisibles() {
    return fotos.filter(it => it.offsetParent !== null);
  }

  function pintar(item) {
    const img = item.querySelector('.galeria__img');
    if (!img) return;
    const fullImage = img.dataset.full || img.src;
    const selectedFormat = (img.currentSrc || img.src).match(/\.(avif|webp)(?:$|\?)/i);
    lightboxImg.src = selectedFormat
      ? fullImage.replace(/\.(?:jpe?g|png)(?=$|\?)/i, `.${selectedFormat[1]}`)
      : fullImage;
    lightboxImg.alt = img.alt;
    if (lightboxCaption) lightboxCaption.textContent = img.alt;
  }

  function openLightbox(item) {
    const visibles = fotosVisibles();
    const i = visibles.indexOf(item);
    currentIndex = i < 0 ? 0 : i;
    pintar(item);
    dialogo.abrir();
    document.addEventListener('keydown', onKeydown);
  }

  function onKeydown(e) {
    if (e.key === 'ArrowLeft') navigate(-1);
    if (e.key === 'ArrowRight') navigate(1);
  }

  function navigate(dir) {
    const visibles = fotosVisibles();
    if (!visibles.length) return;
    currentIndex = (currentIndex + dir + visibles.length) % visibles.length;
    pintar(visibles[currentIndex]);
  }

  fotos.forEach(item => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  document.querySelector('.lightbox__close')?.addEventListener('click', dialogo.cerrar);
  document.querySelector('.lightbox__nav--prev')?.addEventListener('click', () => navigate(-1));
  document.querySelector('.lightbox__nav--next')?.addEventListener('click', () => navigate(1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) dialogo.cerrar(); });
}

/* ══ WHATSAPP CONTEXTUAL ══ */

/**
 * @description Cambia el mensaje pre-armado del botón flotante según la
 * sección que el usuario está viendo. Cada sección declara su mensaje en
 * el atributo data-wa-msg.
 */
function initContextualWhatsApp() {
  const flotante = document.querySelector('.whatsapp-float');
  const movil = document.querySelector('.mobile-cta__btn--wa');
  const secciones = document.querySelectorAll('[data-wa-msg]');

  if ((!flotante && !movil) || !secciones.length) return;

  const base = 'https://wa.me/573147781700?text=';
  let mensajeActual = '';

  function aplicar(mensaje) {
    if (!mensaje || mensaje === mensajeActual) return;
    mensajeActual = mensaje;
    const url = base + encodeURIComponent(mensaje);
    if (flotante) flotante.href = url;
    if (movil) movil.href = url;
  }

  if (!('IntersectionObserver' in window)) {
    aplicar(secciones[0].dataset.waMsg);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) aplicar(entry.target.dataset.waMsg);
    });
  }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

  secciones.forEach((seccion) => observer.observe(seccion));
}

/* ══ INIT ══ */

/**
 * @description Inicializa todas las funcionalidades del sitio
 */
function init() {
  initMobileMenu();
  initTestimonials();
  initFormValidation();
  setActiveNavLink();
  initSmoothScroll();
  initCotizador();
  initGaleria();
  initContextualWhatsApp();

  if (typeof initAnimations === 'function') initAnimations();
}

document.addEventListener('DOMContentLoaded', init);
