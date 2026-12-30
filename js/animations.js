/* ═══════════════════════════════════════
   CONTROL DE PLAGAS — ANIMATIONS.JS
   Componentes de interfaz: volver arriba,
   modal de servicio, FAQ y aviso de cookies.

   El contenido nunca depende de una animación para ser visible.
   La única entrada animada (fotos del hero) vive en style.css.
   ═══════════════════════════════════════ */
(function () {
  'use strict';

  function el(sel) { return document.querySelector(sel); }
  function els(sel) { return document.querySelectorAll(sel); }

  function backToTop() {
    const btn = document.createElement('button');
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Volver arriba');
    btn.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="4 13 10 7 16 13"/></svg>';
    document.body.appendChild(btn);

    btn.addEventListener('click', () => {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      window.scrollTo({ top: 0, behavior });
    });

    let ticking = false;
    function check() {
      if (!ticking) {
        requestAnimationFrame(() => {
          btn.classList.toggle('visible', window.scrollY > 400);
          ticking = false;
        });
        ticking = true;
      }
    }
    window.addEventListener('scroll', check, { passive: true });
    check();
  }

  function serviceModal() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="Detalle del servicio"><button class="modal__close" aria-label="Cerrar"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 5 L15 15 M15 5 L5 15"/></svg></button><div class="modal__body"></div></div>';
    document.body.appendChild(overlay);
    const body = overlay.querySelector('.modal__body');
    const close = overlay.querySelector('.modal__close');

    const dialogo = window.crearDialogo(overlay, 'active');

    close.addEventListener('click', dialogo.cerrar);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) dialogo.cerrar(); });

    /* El modal es un extra: se abre al tocar la tarjeta, pero el enlace
       "Ver más →" navega de verdad a services.html#ancla. Interceptarlo
       rompía la navegación interna y el enlazado interno para SEO. */
    els('.service-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;

        const title = card.querySelector('.service-card__title')?.textContent || 'Servicio';
        const desc = card.querySelector('.service-card__desc')?.textContent || '';
        const iconHTML = card.querySelector('.service-card__icon')?.innerHTML || '';
        const features = card.querySelectorAll('.service-detail__feature') || [];
        let featuresHTML = '';
        if (features.length) {
          featuresHTML = '<div class="modal__features">';
          features.forEach(f => featuresHTML += `<div class="modal__feature">${f.innerHTML}</div>`);
          featuresHTML += '</div>';
        } else {
          featuresHTML = `
            <div class="modal__features">
              <div class="modal__feature"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 9 7 13 15 5"/></svg><span>Profesionales certificados</span></div>
              <div class="modal__feature"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 9 7 13 15 5"/></svg><span>Productos eco-amigables</span></div>
              <div class="modal__feature"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 9 7 13 15 5"/></svg><span>Garantía de resultados</span></div>
            </div>`;
        }
        const detalleHref = card.querySelector('.service-card__link')?.getAttribute('href') || 'services.html';
        const waMsg = encodeURIComponent(`Hola, quiero una cotización de ${title} en Cali.`);

        body.innerHTML = `
          <div class="modal__icon">${iconHTML}</div>
          <h3 class="modal__title">${title}</h3>
          <p class="modal__desc">${desc}</p>
          ${featuresHTML}
          <a href="https://wa.me/573147781700?text=${waMsg}" target="_blank" rel="noopener" class="btn btn--whatsapp modal__cta">Cotizar por WhatsApp</a>
          <a href="${detalleHref}" class="btn btn--secondary-dark modal__cta" style="margin-top:.625rem;">Ver detalles del servicio</a>
        `;
        dialogo.abrir();
      });
    });
  }

  function faqAccordion() {
    els('.faq-question').forEach(q => {
      q.addEventListener('click', () => {
        const item = q.closest('.faq-item');
        const isActive = item.classList.contains('active');
        els('.faq-item.active').forEach(i => {
          i.classList.remove('active');
          i.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
        });
        if (!isActive) {
          item.classList.add('active');
          q.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  function cookieConsent() {
    if (localStorage.getItem('cookiesAccepted')) return;
    const banner = document.createElement('div');
    banner.className = 'cookie-consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Aviso de cookies');
    banner.innerHTML = `
      <p>Usamos cookies para mejorar tu experiencia. Al continuar navegando aceptas su uso. <a href="privacidad.html">Aviso de Privacidad</a></p>
      <button class="cookie-consent__btn" type="button">Aceptar</button>
    `;
    document.body.appendChild(banner);
    const events = ['pointerdown', 'keydown', 'scroll'];
    const showAfterInteraction = () => {
      events.forEach((eventName) => window.removeEventListener(eventName, showAfterInteraction));
      setTimeout(() => banner.classList.add('show'), 1500);
    };
    events.forEach((eventName) => {
      window.addEventListener(eventName, showAfterInteraction, { once: true, passive: true });
    });
    banner.querySelector('.cookie-consent__btn').addEventListener('click', () => {
      localStorage.setItem('cookiesAccepted', 'true');
      banner.classList.remove('show');
      setTimeout(() => banner.remove(), 500);
    });
  }

  function initAnimations() {
    backToTop();
    serviceModal();
    faqAccordion();
    cookieConsent();
  }

  window.initAnimations = initAnimations;
})();
