/**
 * Interações do site: estado do cabeçalho, menu mobile e cópia do IP.
 * Script único, sem dependências externas e sem coleta de dados.
 * Mantido como arquivo estático para permitir uma CSP estrita (script-src 'self').
 */
(function () {
  'use strict';

  /* ---------------------------------------------------------------------- */
  /* Cabeçalho: borda e fundo ao rolar                                       */
  /* ---------------------------------------------------------------------- */
  var header = document.querySelector('[data-site-header]');

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ---------------------------------------------------------------------- */
  /* Menu mobile                                                             */
  /* ---------------------------------------------------------------------- */
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var siteNav = document.querySelector('[data-site-nav]');

  function setMenu(open) {
    if (!menuToggle || !siteNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    siteNav.dataset.open = String(open);
    if (header) header.classList.toggle('is-menu-open', open);
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenu(!isOpen);
    });
  }

  if (siteNav) {
    siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuToggle.focus();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 900) setMenu(false);
  });

  /* ---------------------------------------------------------------------- */
  /* Cópia do endereço do servidor                                           */
  /* ---------------------------------------------------------------------- */
  function legacyCopy(value) {
    try {
      var field = document.createElement('textarea');
      field.value = value;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.top = '0';
      field.style.left = '0';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      var ok = document.execCommand('copy');
      field.remove();
      return ok;
    } catch (error) {
      return false;
    }
  }

  document.querySelectorAll('[data-copy-ip]').forEach(function (button) {
    var card = button.closest('[data-ip-card]');
    var status = card ? card.querySelector('[data-copy-status]') : null;

    function announce(message) {
      if (status) status.textContent = message;
    }

    button.addEventListener('click', function () {
      // Lê o endereço no momento do clique: nunca copia um valor fictício.
      var address = card && card.dataset.address ? card.dataset.address.trim() : '';

      // Nunca afirma ter copiado quando não há endereço configurado.
      if (!address) {
        announce('O endereço ainda não foi divulgado.');
        return;
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(address).then(
          function () {
            announce('Endereço copiado: ' + address);
          },
          function () {
            if (legacyCopy(address)) {
              announce('Endereço copiado: ' + address);
            } else {
              announce('Não foi possível copiar automaticamente. O endereço é: ' + address);
            }
          }
        );
        return;
      }

      if (legacyCopy(address)) {
        announce('Endereço copiado: ' + address);
      } else {
        announce('Não foi possível copiar automaticamente. O endereço é: ' + address);
      }
    });
  });
})();
